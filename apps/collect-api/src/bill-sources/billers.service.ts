import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { BillSourceMethod, CollectionRail, Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere, scopedResult } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';


export class UpsertBillSourceConfigDto {
  @ApiProperty({ enum: BillSourceMethod }) @IsEnum(BillSourceMethod) method!: BillSourceMethod;
  @ApiProperty() @IsObject() config!: Record<string, unknown>;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional({ description: "Set this method as the Biller's active source method" })
  @IsOptional() @IsBoolean() setActive?: boolean;
}

export class UpsertRailConfigDto {
  @ApiProperty({ enum: CollectionRail }) @IsEnum(CollectionRail) rail!: CollectionRail;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsObject() config?: Record<string, unknown>;
}

export class DiscoverBillDto {
  @ApiPropertyOptional() @IsOptional() @IsString() customerRef?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() externalBillId?: string;
}

@Injectable()
export class BillersService {
  constructor(
    private readonly prisma: PrismaService,
  ) {}

  private async findBillerOrThrow(actor: CollectActor, billerId: string) {
    const biller = await this.prisma.biller.findUnique({ where: { id: billerId, organization: organizationAccessWhere(actor, true) } });
    if (!biller) throw new NotFoundException(`Biller ${billerId} not found`);
    return biller;
  }

  async findAll(actor: CollectActor, opts: { organizationId?: string; page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = { organization: organizationAccessWhere(actor), ...(opts.organizationId ? { organizationId: opts.organizationId } : {}) };
    const [items, total] = await Promise.all([
      this.prisma.biller.findMany({
        where,
        include: { organization: true },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.biller.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(actor: CollectActor, billerId: string) {
    const biller = await this.prisma.biller.findUnique({
      where: { id: billerId, organization: organizationAccessWhere(actor) },
      include: {
        organization: true,
        sourceConfigs: { select: { id: true, billerId: true, method: true, isActive: true } },
        railConfigs: { select: { id: true, billerId: true, rail: true, isActive: true } },
      },
    });
    if (!biller) throw new NotFoundException(`Biller ${billerId} not found`);
    return biller;
  }

  async upsertSourceConfig(actor: CollectActor, billerId: string, dto: UpsertBillSourceConfigDto) {
    await this.findBillerOrThrow(actor, billerId);

    const sourceConfig = await scopedResult(this.prisma.billSourceConfig.upsert({
      where: { billerId_method: { billerId, method: dto.method }, biller: { organization: organizationAccessWhere(actor, true) } },
      update: { config: dto.config as Prisma.InputJsonValue, isActive: dto.isActive ?? true },
      create: { biller: { connect: { id: billerId, organization: organizationAccessWhere(actor, true) } }, method: dto.method, config: dto.config as Prisma.InputJsonValue, isActive: dto.isActive ?? true },
    }));

    if (dto.setActive) {
      await scopedResult(this.prisma.biller.update({ where: { id: billerId, organization: organizationAccessWhere(actor, true) }, data: { activeSourceMethod: dto.method } }));
    }

    return sourceConfig;
  }

  async upsertRailConfig(actor: CollectActor, billerId: string, dto: UpsertRailConfigDto) {
    await this.findBillerOrThrow(actor, billerId);
    this.validateBankCpsConfig(dto);

    const railConfig = await scopedResult(this.prisma.billerCollectionRailConfig.upsert({
      where: { billerId_rail: { billerId, rail: dto.rail }, biller: { organization: organizationAccessWhere(actor, true) } },
      update: { isActive: dto.isActive ?? true, config: dto.config as Prisma.InputJsonValue | undefined },
      create: { biller: { connect: { id: billerId, organization: organizationAccessWhere(actor, true) } }, rail: dto.rail, isActive: dto.isActive ?? true, config: dto.config as Prisma.InputJsonValue | undefined },
    }));

    // The rail row trigger queues its snapshot in the same transaction.

    return railConfig;
  }

  private validateBankCpsConfig(dto: UpsertRailConfigDto) {
    if (dto.rail !== 'BANK' || dto.isActive === false) return;

    const config = dto.config;
    const requiredFields = [
      'clientProfileNumber',
      'nominatedAccountNumber',
      'fileNamePrefix',
      'clientIndicator',
    ];
    const missing = requiredFields.filter((field) => typeof config?.[field] !== 'string' || !String(config[field]).trim());
    if (missing.length) {
      throw new UnprocessableEntityException(
        `An active BANK rail requires CPS config fields: ${missing.join(', ')}`,
      );
    }
  }
}
