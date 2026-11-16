import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MerchantAuthService } from '../merchant-auth/merchant-auth.service';
import type { MerchantAuthUser } from '../auth/auth.types';
import { InviteTeamMemberDto, UpdateTeamMemberDto } from './dto/merchant-team.dto';

const memberSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  status: true,
  inviteExpiresAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

@Injectable()
export class MerchantTeamService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auth: MerchantAuthService,
  ) {}

  list(merchantId: string) {
    return this.prisma.merchantUser.findMany({
      where: { merchantId },
      select: memberSelect,
      orderBy: [{ status: 'asc' }, { name: 'asc' }],
    });
  }

  /** No mailer exists yet: the invite link is returned for the admin to share. */
  invite(actor: MerchantAuthUser, dto: InviteTeamMemberDto) {
    return this.auth.invite(
      { merchantId: actor.merchantId, email: dto.email, name: dto.name, role: dto.role },
      actor.id,
    );
  }

  async update(actor: MerchantAuthUser, memberId: string, dto: UpdateTeamMemberDto) {
    const member = await this.prisma.merchantUser.findFirst({ where: { id: memberId, merchantId: actor.merchantId } });
    if (!member) throw new NotFoundException('Team member not found');
    if (dto.role === undefined && dto.status === undefined) throw new BadRequestException('Nothing to change');
    // Self-changes could lock the only admin out; another admin does it.
    if (member.id === actor.id) throw new BadRequestException("You can't change your own role or access");
    if (dto.status === 'ACTIVE' && member.status === 'PENDING') {
      throw new BadRequestException('Pending members become active by accepting their invite');
    }

    const losesAdmin =
      member.role === 'ADMIN' && member.status === 'ACTIVE' && (dto.role === 'VIEWER' || dto.status === 'DISABLED');

    return this.prisma.$transaction(async (tx) => {
      if (losesAdmin) {
        // Serialise admin changes per merchant so two admins can't demote each other at once.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${'merchant-admins:' + actor.merchantId}))`;
        const admins = await tx.merchantUser.count({
          where: { merchantId: actor.merchantId, role: 'ADMIN', status: 'ACTIVE' },
        });
        if (admins <= 1) throw new ConflictException('A merchant must keep at least one active admin');
      }
      return tx.merchantUser.update({
        where: { id: member.id },
        data: {
          ...(dto.role ? { role: dto.role } : {}),
          ...(dto.status ? { status: dto.status } : {}),
        },
        select: memberSelect,
      });
    });
  }
}
