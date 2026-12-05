import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { OrganizationType } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere, scopedResult } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';


export class CreateOrganizationDto {
  @ApiProperty({ enum: OrganizationType }) @IsEnum(OrganizationType) type!: OrganizationType;
  @ApiProperty() @IsString() name!: string;
  @ApiProperty() @IsString() code!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() logoUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() contactEmail?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() externalRef?: string;
}

export class CreateBillerDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty() @IsString() code!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() callbackUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() defaultCurrency?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() profile?: string;
}

export class UpdateOrganizationDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() logoUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() contactEmail?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: CollectActor, dto: CreateOrganizationDto) {
    organizationAccessWhere(actor);
    return this.prisma.$transaction(async (tx) => {
      const memberships = await tx.organizationMembership.findMany({ where: {
        userId: actor.userId, isActive: true, user: { isActive: true },
        role: { in: ['OWNER', 'ADMIN'] }, organization: { type: 'INTERNAL', isActive: true },
      } });
      const grant = memberships.length ? await tx.permissionGrant.findFirst({ where: {
        isActive: true, organizationType: 'INTERNAL', membershipRole: { in: memberships.map(m => m.role) },
        permission: { code: 'organization.create', isActive: true },
      } }) : null;
      if (!grant) throw new ForbiddenException('Organization creation requires an explicit internal administrator grant');
      return tx.organization.create({ data: {
        type: dto.type, name: dto.name, code: dto.code, logoUrl: dto.logoUrl,
        contactEmail: dto.contactEmail, externalRef: dto.externalRef,
        memberships: { create: { userId: actor.userId, role: 'OWNER' } },
      } });
    });
  }

  async findAll(actor: CollectActor, opts: { type?: OrganizationType; page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = { AND: [organizationAccessWhere(actor)], ...(opts.type ? { type: opts.type } : {}) };
    const [items, total] = await Promise.all([
      this.prisma.organization.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.organization.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(actor: CollectActor, id: string) {
    const org = await this.prisma.organization.findFirst({
      where: { id, AND: [organizationAccessWhere(actor)] },
      include: { billers: true, billingProfile: true, complianceProfile: true },
    });
    if (!org) throw new NotFoundException(`Organization ${id} not found`);
    return org;
  }

  async update(actor: CollectActor, id: string, dto: UpdateOrganizationDto) {
    return scopedResult(this.prisma.organization.update({
      where: { id, AND: [organizationAccessWhere(actor, true)] },
      data: { name: dto.name, logoUrl: dto.logoUrl, contactEmail: dto.contactEmail, isActive: dto.isActive },
    }));
  }

  addBiller(actor: CollectActor, organizationId: string, dto: CreateBillerDto) {
    return scopedResult(this.prisma.biller.create({ data: {
      name: dto.name, code: dto.code, callbackUrl: dto.callbackUrl,
      defaultCurrency: dto.defaultCurrency, profile: dto.profile,
      organization: { connect: { id: organizationId, AND: [organizationAccessWhere(actor, true)] } },
    } }));
  }

  findBillers(actor: CollectActor, organizationId: string) {
    return this.prisma.biller.findMany({ where: { organizationId, organization: organizationAccessWhere(actor) } });
  }
}
