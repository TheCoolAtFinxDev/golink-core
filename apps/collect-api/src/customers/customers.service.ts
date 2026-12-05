import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import {
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  IsBoolean,
  IsNotEmpty,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EmploymentType, Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';

// ─── Nested DTOs ─────────────────────────────────────────────────────────────

export class KycProfileDto {
  @ApiPropertyOptional() @IsOptional() @IsString() firstName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() lastName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() dateOfBirth?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() nationality?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() nationalIdNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() passportNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() idDocumentType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() idDocumentNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() idDocumentCountry?: string;
}

export class AddressDto {
  @ApiPropertyOptional() @IsOptional() @IsString() addressLine1?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() addressLine2?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() province?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() country?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() postalCode?: string;
}

export class EmployerDto {
  @ApiPropertyOptional({ enum: EmploymentType }) @IsOptional() @IsEnum(EmploymentType) employmentType?: EmploymentType;
  @ApiPropertyOptional() @IsOptional() @IsString() employerName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() occupation?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phoneNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() addressLine1?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() city?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() country?: string;
}

export class BankAccountDto {
  @ApiProperty() @IsString() bankName!: string;
  @ApiProperty() @IsString() accountName!: string;
  @ApiProperty() @IsString() accountNumber!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() accountType?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() branchCode?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isPrimary?: boolean;
}

// ─── Top-level DTOs ───────────────────────────────────────────────────────────

export class CreateCustomerDto {
  @ApiProperty() @IsEmail() email!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phoneNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() alternativePhoneNumber?: string;
  @ApiProperty() @IsString() @IsNotEmpty() organizationId!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() externalRef?: string;
  @ApiPropertyOptional({ type: KycProfileDto }) @IsOptional() @ValidateNested() @Type(() => KycProfileDto) kycProfile?: KycProfileDto;
  @ApiPropertyOptional({ type: AddressDto }) @IsOptional() @ValidateNested() @Type(() => AddressDto) address?: AddressDto;
  @ApiPropertyOptional({ type: EmployerDto }) @IsOptional() @ValidateNested() @Type(() => EmployerDto) employer?: EmployerDto;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phoneNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() alternativePhoneNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() externalRef?: string;
  @ApiPropertyOptional({ type: KycProfileDto }) @IsOptional() @ValidateNested() @Type(() => KycProfileDto) kycProfile?: KycProfileDto;
  @ApiPropertyOptional({ type: AddressDto }) @IsOptional() @ValidateNested() @Type(() => AddressDto) address?: AddressDto;
  @ApiPropertyOptional({ type: EmployerDto }) @IsOptional() @ValidateNested() @Type(() => EmployerDto) employer?: EmployerDto;
}

// ─── Service ─────────────────────────────────────────────────────────────────

const CUSTOMER_INCLUDE = {
  kycProfile: true,
  address: true,
  employer: true,
  bankAccounts: true,
} as const;

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  create(actor: CollectActor, dto: CreateCustomerDto) {
    if (!dto.organizationId?.trim()) throw new BadRequestException('organizationId is required');
    return this.hideMissingResource(this.prisma.customer.create({
      data: {
        email: dto.email,
        name: dto.name,
        phoneNumber: dto.phoneNumber,
        alternativePhoneNumber: dto.alternativePhoneNumber,
        organization: { connect: { id: dto.organizationId, AND: [organizationAccessWhere(actor, true)] } },
        externalRef: dto.externalRef,
        kycProfile: dto.kycProfile
          ? { create: { ...dto.kycProfile, dateOfBirth: dto.kycProfile.dateOfBirth ? new Date(dto.kycProfile.dateOfBirth) : undefined } }
          : undefined,
        address: dto.address ? { create: dto.address } : undefined,
        employer: dto.employer ? { create: dto.employer } : undefined,
      },
      include: CUSTOMER_INCLUDE,
    }));
  }

  async findAll(actor: CollectActor, opts: { organizationId?: string; page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where: Prisma.CustomerWhereInput = {
      organization: organizationAccessWhere(actor),
      ...(opts.organizationId ? { organizationId: opts.organizationId } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.customer.findMany({
        where,
        include: CUSTOMER_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.customer.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(actor: CollectActor, id: string) {
    const customer = await this.prisma.customer.findFirst({
      where: { id, organization: organizationAccessWhere(actor) },
      include: {
        ...CUSTOMER_INCLUDE,
        bills: { where: { organization: organizationAccessWhere(actor) }, take: 10, orderBy: { createdAt: 'desc' } },
      },
    });
    if (!customer) throw new NotFoundException(`Customer ${id} not found`);
    return customer;
  }

  async update(actor: CollectActor, id: string, dto: UpdateCustomerDto) {
    return this.hideMissingResource(this.prisma.customer.update({
      where: { id, organization: organizationAccessWhere(actor, true) },
      data: {
        name: dto.name,
        phoneNumber: dto.phoneNumber,
        alternativePhoneNumber: dto.alternativePhoneNumber,
        externalRef: dto.externalRef,
        kycProfile: dto.kycProfile
          ? {
              upsert: {
                create: { ...dto.kycProfile, dateOfBirth: dto.kycProfile.dateOfBirth ? new Date(dto.kycProfile.dateOfBirth) : undefined },
                update: { ...dto.kycProfile, dateOfBirth: dto.kycProfile.dateOfBirth ? new Date(dto.kycProfile.dateOfBirth) : undefined },
              },
            }
          : undefined,
        address: dto.address
          ? { upsert: { create: dto.address, update: dto.address } }
          : undefined,
        employer: dto.employer
          ? { upsert: { create: dto.employer, update: dto.employer } }
          : undefined,
      },
      include: CUSTOMER_INCLUDE,
    }));
  }

  addBankAccount(actor: CollectActor, customerId: string, dto: BankAccountDto) {
    return this.hideMissingResource(this.prisma.customerBankAccount.create({
      data: {
        bankName: dto.bankName,
        accountName: dto.accountName,
        accountNumber: dto.accountNumber,
        accountType: dto.accountType,
        branchCode: dto.branchCode,
        isPrimary: dto.isPrimary,
        customer: { connect: { id: customerId, organization: organizationAccessWhere(actor, true) } },
      },
    }));
  }

  getBankAccounts(actor: CollectActor, customerId: string) {
    return this.prisma.customerBankAccount.findMany({
      where: { customerId, customer: { organization: organizationAccessWhere(actor) } },
    });
  }

  async deleteBankAccount(actor: CollectActor, customerId: string, accountId: string) {
    await this.hideMissingResource(this.prisma.customerBankAccount.delete({
      where: { id: accountId, customerId, customer: { organization: organizationAccessWhere(actor, true) } },
    }));
  }

  private async hideMissingResource<T>(operation: Promise<T>): Promise<T> {
    try {
      return await operation;
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
        throw new NotFoundException('Resource not found or not accessible');
      }
      throw error;
    }
  }
}
