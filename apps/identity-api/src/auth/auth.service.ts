import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async currentUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        displayName: true,
        isActive: true,
        memberships: {
          where: { isActive: true, organization: { isActive: true } },
          orderBy: { organization: { name: 'asc' } },
          select: {
            id: true,
            role: true,
            organization: { select: { id: true, name: true, code: true } },
            entitlements: {
              where: { isActive: true },
              select: { service: true, code: true, expiresAt: true },
            },
          },
        },
      },
    });
    if (!user?.isActive) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      memberships: user.memberships,
    };
  }
}
