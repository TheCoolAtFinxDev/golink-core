import { ConflictException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { MembershipRole, Prisma } from '../../generated/prisma';

export interface IdentityActor {
  userId: string;
}

export interface AuthenticatedRequest {
  user: IdentityActor;
}

export const READ_ROLES: MembershipRole[] = [
  MembershipRole.OWNER,
  MembershipRole.ADMIN,
  MembershipRole.OPERATOR,
  MembershipRole.VIEWER,
];
export const WRITE_ROLES: MembershipRole[] = [MembershipRole.OWNER, MembershipRole.ADMIN];
export const ADMIN_ROLES: MembershipRole[] = [MembershipRole.OWNER, MembershipRole.ADMIN];

// Resolve access in the resource query, never from client-supplied roles.
export function organizationAccessWhere(
  actor: IdentityActor,
  access: 'read' | 'write' = 'read',
): Prisma.OrganizationWhereInput {
  if (!actor?.userId) throw new UnauthorizedException();
  return {
    isActive: true,
    memberships: {
      some: {
        userId: actor.userId,
        isActive: true,
        user: { isActive: true },
        role: { in: access === 'write' ? WRITE_ROLES : READ_ROLES },
      },
    },
  };
}

// Admin (OWNER/ADMIN) membership of one specific organization, for
// membership and entitlement management.
export function adminMembershipWhere(actor: IdentityActor, organizationId: string): Prisma.MembershipWhereInput {
  if (!actor?.userId) throw new UnauthorizedException();
  return {
    organizationId,
    userId: actor.userId,
    isActive: true,
    user: { isActive: true },
    role: { in: ADMIN_ROLES },
    organization: { isActive: true },
  };
}

export async function scopedResult<T>(operation: Promise<T>): Promise<T> {
  try {
    return await operation;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') throw new NotFoundException('Resource not found or not accessible');
      if (error.code === 'P2002') throw new ConflictException('Resource reference is unavailable');
    }
    throw error;
  }
}
