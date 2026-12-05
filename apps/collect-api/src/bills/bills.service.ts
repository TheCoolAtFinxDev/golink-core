import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsObject, IsOptional, IsString, Min } from 'class-validator';
import { BillStatus, BillType, CollectionRail, GolinkProduct, SubscriptionInterval } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere, scopedResult } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';


export class CreateBillDto {
  @ApiProperty() @IsString() externalBillId!: string;
  @ApiProperty() @IsString() organizationId!: string;
  @ApiProperty() @IsString() billerId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() customerId?: string;
  @ApiPropertyOptional({ enum: BillType }) @IsOptional() @IsEnum(BillType) type?: BillType;
  @ApiPropertyOptional({ enum: GolinkProduct }) @IsOptional() @IsEnum(GolinkProduct) product?: GolinkProduct;
  @ApiPropertyOptional({ enum: CollectionRail }) @IsOptional() @IsEnum(CollectionRail) collectionRail?: CollectionRail;
  @ApiProperty() @IsInt() @Min(1) amount!: number;
  @ApiProperty() @IsString() currency!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ enum: SubscriptionInterval }) @IsOptional() @IsEnum(SubscriptionInterval) interval?: SubscriptionInterval;
}

export class CreateBillPaymentDto {
  @ApiPropertyOptional({ enum: CollectionRail }) @IsOptional() @IsEnum(CollectionRail) rail?: CollectionRail;
  @ApiPropertyOptional() @IsOptional() @IsString() idempotencyKey?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsObject()
  payer?: Record<string, unknown>;
}

@Injectable()
export class BillsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  create(actor: CollectActor, dto: CreateBillDto) {
    const { organizationId, billerId, customerId, ...data } = dto;
    const scope = organizationAccessWhere(actor, true);
    return scopedResult(this.prisma.bill.create({ data: {
      ...data,
      organization: { connect: { id: organizationId, AND: [scope] } },
      biller: { connect: { id: billerId, organizationId, organization: scope } },
      ...(customerId ? { customer: { connect: { id: customerId, organizationId, organization: scope } } } : {}),
    } }));
  }

  async findAll(actor: CollectActor, opts: {
    organizationId?: string;
    billerId?: string;
    status?: BillStatus;
    customerId?: string;
    page?: number;
    pageSize?: number;
  }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = {
      organization: organizationAccessWhere(actor),
      organizationId: opts.organizationId,
      billerId: opts.billerId,
      customerId: opts.customerId,
      status: opts.status,
    };
    const [items, total] = await Promise.all([
      this.prisma.bill.findMany({
        where,
        include: { paymentProjections: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.bill.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(actor: CollectActor, id: string, write = false) {
    const bill = await this.prisma.bill.findFirst({
      where: { id, organization: organizationAccessWhere(actor, write) },
      include: { paymentProjections: true, customer: true, biller: true },
    });
    if (!bill || bill.biller.organizationId !== bill.organizationId ||
        (bill.customer && bill.customer.organizationId !== bill.organizationId)) {
      throw new NotFoundException(`Bill ${id} not found`);
    }
    return bill;
  }

  async findByExternalId(actor: CollectActor, externalBillId: string) {
    const bill = await this.prisma.bill.findFirst({
      where: { externalBillId, organization: organizationAccessWhere(actor) },
      include: { paymentProjections: true },
    });
    if (!bill) throw new NotFoundException(`Bill with externalBillId ${externalBillId} not found`);
    return bill;
  }

  async updateStatus(actor: CollectActor, id: string, status: BillStatus) {
    return scopedResult(this.prisma.bill.update({
      where: { id, organization: organizationAccessWhere(actor, true) }, data: { status },
    }));
  }

  async initiatePayment(actor: CollectActor, id: string, dto: CreateBillPaymentDto) {
    const bill = await this.findOne(actor, id, true);

    const rail = dto.rail ?? bill.collectionRail;
    if (!rail) {
      throw new UnprocessableEntityException(`Bill ${id} does not have a configured collection rail`);
    }

    const payer = {
      ...(bill.customer?.name ? { name: bill.customer.name } : {}),
      ...(bill.customer?.phoneNumber ? { phone: bill.customer.phoneNumber } : {}),
      ...((dto.payer as Record<string, unknown> | undefined) ?? {}),
      customerId: bill.customerId ?? undefined,
    };
    if (!Object.values(payer).some(value => value !== undefined && value !== null && value !== '')) {
      throw new UnprocessableEntityException('payer details are required to initiate a bill payment');
    }

    const baseUrl = this.config.get<string>('TRANSACT_API_URL', 'http://127.0.0.1:4001/api');
    const internalKey = this.config.get<string>('TRANSACT_INTERNAL_API_KEY', '');
    if (!internalKey) {
      throw new UnprocessableEntityException('TRANSACT_INTERNAL_API_KEY is not configured');
    }

    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/internal/collect/payments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Internal-Key': internalKey,
      },
      body: JSON.stringify({
        billId: bill.id,
        billerId: bill.billerId,
        organizationId: bill.organizationId,
        rail,
        idempotencyKey: dto.idempotencyKey ?? `collect-bill:${bill.id}`,
        amountMinor: bill.amount,
        currency: bill.currency,
        payer,
        description: dto.description ?? bill.description ?? undefined,
        sourceReference: bill.externalBillId,
        metadata: {
          billId: bill.id,
          customerId: bill.customerId ?? undefined,
          billerId: bill.billerId,
          organizationId: bill.organizationId,
        },
      }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      const message = typeof body === 'object' && body && 'message' in body
        ? String((body as Record<string, unknown>)['message'])
        : `Transact payment request failed with status ${response.status}`;
      throw new UnprocessableEntityException(message);
    }

    return body;
  }
}
