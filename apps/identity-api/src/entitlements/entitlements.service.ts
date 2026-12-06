import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { SuiteService } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import {
  adminMembershipWhere,
  organizationAccessWhere,
  scopedResult,
} from '../auth/identity-access';
import type { IdentityActor } from '../auth/identity-access';

export class GrantEntitlementDto {
  @ApiProperty({ enum: SuiteService, description: 'Suite service the grant applies to' })
  @IsEnum(SuiteService)
  service!: SuiteService;

  @ApiProperty({ example: 'organization.create', description: 'Capability code within the service' })
  @Matches(/^[a-z][a-z0-9-]*(\.[a-z][a-z0-9-]*)*$/)
  code!: string;

  @ApiPropertyOptional({ description: 'Narrow the grant to one membership; omit for an organization-wide grant' })
  @IsOptional()
  @IsString()
  membershipId?: string;

  @ApiPropertyOptional({ description: 'ISO-8601 expiry; omit for no expiry' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

@Injectable()
export class EntitlementsService {
  constructor(private readonly prisma: PrismaService) {}

  list(actor: IdentityActor, organizationId: string, opts: { service?: SuiteService; membershipId?: string }) {
    return this.prisma.entitlement.findMany({
      where: {
        organizationId,
        organization: organizationAccessWhere(actor),
        ...(opts.service ? { service: opts.service } : {}),
        ...(opts.membershipId ? { membershipId: opts.membershipId } : {}),
      },
      orderBy: [{ service: 'asc' }, { code: 'asc' }],
      include: { membership: { select: { id: true, user: { select: { email: true } } } } },
    });
  }

  async grant(actor: IdentityActor, organizationId: string, dto: GrantEntitlementDto) {
    await this.assertAdmin(actor, organizationId);
    if (dto.membershipId) {
      const membership = await this.prisma.membership.findFirst({
        where: { id: dto.membershipId, organizationId },
        select: { id: true },
      });
      if (!membership) throw new NotFoundException(`Membership ${dto.membershipId} not found`);
    }
    const membershipId = dto.membershipId ?? null;
    const existing = await this.prisma.entitlement.findFirst({
      where: { service: dto.service, code: dto.code, organizationId, membershipId },
    });
    if (existing) {
      return this.prisma.entitlement.update({
        where: { id: existing.id },
        data: { isActive: true, grantedByUserId: actor.userId, expiresAt: dto.expiresAt ?? null },
      });
    }
    return scopedResult(this.prisma.entitlement.create({
      data: {
        service: dto.service,
        code: dto.code,
        organizationId,
        membershipId,
        grantedByUserId: actor.userId,
        expiresAt: dto.expiresAt ?? null,
      },
    }));
  }

  async revoke(actor: IdentityActor, organizationId: string, entitlementId: string) {
    await this.assertAdmin(actor, organizationId);
    const entitlement = await this.prisma.entitlement.findFirst({
      where: { id: entitlementId, organizationId },
    });
    if (!entitlement) throw new NotFoundException(`Entitlement ${entitlementId} not found`);
    return this.prisma.entitlement.update({
      where: { id: entitlement.id },
      data: { isActive: false },
    });
  }

  private async assertAdmin(actor: IdentityActor, organizationId: string) {
    const admin = await this.prisma.membership.findFirst({
      where: adminMembershipWhere(actor, organizationId),
      select: { id: true },
    });
    if (!admin) throw new ForbiddenException('Entitlement administration requires an OWNER or ADMIN role');
  }
}
