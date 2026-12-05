import { NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { OrganizationMembershipRole, Prisma } from '../../generated/prisma';

export interface CollectActor {
  userId: string;
}

export interface AuthenticatedRequest {
  user: CollectActor;
}

// Resolve access in the resource query, never from client-supplied roles.
export function organizationAccessWhere(
  actor: CollectActor,
  write = false,
): Prisma.OrganizationWhereInput {
  if (!actor?.userId) throw new UnauthorizedException();
  return {
    isActive: true,
    memberships: {
      some: {
        userId: actor.userId,
        isActive: true,
        user: { isActive: true },
        role: {
          in: write
            ? [OrganizationMembershipRole.OWNER, OrganizationMembershipRole.ADMIN, OrganizationMembershipRole.OPERATOR]
            : [OrganizationMembershipRole.OWNER, OrganizationMembershipRole.ADMIN, OrganizationMembershipRole.OPERATOR, OrganizationMembershipRole.VIEWER],
        },
      },
    },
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
