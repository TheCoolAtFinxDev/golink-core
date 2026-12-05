import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { MembershipRole } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import {
  adminMembershipWhere,
  organizationAccessWhere,
  scopedResult,
} from '../auth/identity-access';
import type { IdentityActor } from '../auth/identity-access';

export class CreateOrganizationDto {
  @ApiProperty() @IsString() name!: string;
  @ApiProperty() @Matches(/^[a-z0-9][a-z0-9-]*$/) code!: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() contactEmail?: string;
}

export class UpdateOrganizationDto extends PartialType(CreateOrganizationDto) {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

export class AddMembershipDto {
  @ApiProperty({ description: 'Email of an already-provisioned identity user' })
  @IsEmail()
  email!: string;

  @ApiProperty({ enum: MembershipRole }) @IsEnum(MembershipRole) role!: MembershipRole;
}

export class UpdateMembershipDto {
  @ApiPropertyOptional({ enum: MembershipRole }) @IsOptional() @IsEnum(MembershipRole) role?: MembershipRole;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(actor: IdentityActor, dto: CreateOrganizationDto) {
    organizationAccessWhere(actor);
    return scopedResult(this.prisma.organization.create({
      data: {
        name: dto.name,
        code: dto.code,
        contactEmail: dto.contactEmail,
        memberships: { create: { userId: actor.userId, role: MembershipRole.OWNER, isPrimary: true } },
      },
    }));
  }

  async findAll(actor: IdentityActor, opts: { page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = organizationAccessWhere(actor);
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

  async findOne(actor: IdentityActor, id: string) {
    const org = await this.prisma.organization.findFirst({
      where: { id, AND: [organizationAccessWhere(actor)] },
      include: {
        memberships: {
          where: { isActive: true },
          select: {
            id: true,
            role: true,
            isPrimary: true,
            user: { select: { id: true, email: true, displayName: true } },
          },
        },
      },
    });
    if (!org) throw new NotFoundException(`Organization ${id} not found`);
    return org;
  }

  update(actor: IdentityActor, id: string, dto: UpdateOrganizationDto) {
    return scopedResult(this.prisma.organization.update({
      where: { id, AND: [organizationAccessWhere(actor, 'write')] },
      data: {
        name: dto.name,
        code: dto.code,
        contactEmail: dto.contactEmail,
        isActive: dto.isActive,
      },
    }));
  }

  // ─── Memberships ───────────────────────────────────────────────────────────

  async listMemberships(actor: IdentityActor, organizationId: string) {
    return this.prisma.membership.findMany({
      where: { organizationId, organization: organizationAccessWhere(actor) },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        role: true,
        isActive: true,
        isPrimary: true,
        user: { select: { id: true, email: true, displayName: true, isActive: true } },
      },
    });
  }

  async addMembership(actor: IdentityActor, organizationId: string, dto: AddMembershipDto) {
    await this.assertAdmin(actor, organizationId);
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) {
      throw new NotFoundException('No active identity user with this email');
    }
    const existing = await this.prisma.membership.findUnique({
      where: { organizationId_userId: { organizationId, userId: user.id } },
    });
    if (existing?.isActive) throw new ConflictException('User is already a member of this organization');
    if (existing) {
      return this.prisma.membership.update({
        where: { id: existing.id },
        data: { role: dto.role, isActive: true },
      });
    }
    return scopedResult(this.prisma.membership.create({
      data: { organizationId, userId: user.id, role: dto.role },
    }));
  }

  async updateMembership(
    actor: IdentityActor,
    organizationId: string,
    membershipId: string,
    dto: UpdateMembershipDto,
  ) {
    await this.assertAdmin(actor, organizationId);
    const membership = await this.findMembership(organizationId, membershipId);
    const demotesOwner =
      membership.role === MembershipRole.OWNER &&
      membership.isActive &&
      ((dto.role !== undefined && dto.role !== MembershipRole.OWNER) || dto.isActive === false);
    if (demotesOwner) await this.assertAnotherActiveOwner(organizationId, membershipId);
    return this.prisma.membership.update({
      where: { id: membership.id },
      data: { role: dto.role, isActive: dto.isActive },
    });
  }

  async removeMembership(actor: IdentityActor, organizationId: string, membershipId: string) {
    return this.updateMembership(actor, organizationId, membershipId, { isActive: false });
  }

  private async assertAdmin(actor: IdentityActor, organizationId: string) {
    const admin = await this.prisma.membership.findFirst({
      where: adminMembershipWhere(actor, organizationId),
      select: { id: true },
    });
    if (!admin) throw new ForbiddenException('Organization membership administration requires an OWNER or ADMIN role');
  }

  private async findMembership(organizationId: string, membershipId: string) {
    const membership = await this.prisma.membership.findFirst({
      where: { id: membershipId, organizationId },
    });
    if (!membership) throw new NotFoundException(`Membership ${membershipId} not found`);
    return membership;
  }

  private async assertAnotherActiveOwner(organizationId: string, membershipId: string) {
    const otherOwner = await this.prisma.membership.findFirst({
      where: {
        organizationId,
        id: { not: membershipId },
        isActive: true,
        role: MembershipRole.OWNER,
        user: { isActive: true },
      },
      select: { id: true },
    });
    if (!otherOwner) throw new ConflictException('An organization must keep at least one active OWNER');
  }
}
