import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertVerificationTierDto } from './dto/upsert-verification-tier.dto';

@Injectable()
export class VerificationTiersService {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(clientId: string, dto: UpsertVerificationTierDto) {
    try {
      return await this.prisma.verificationTier.upsert({
        where: { clientId_code: { clientId, code: dto.code } },
        update: {
          name: dto.name,
          rank: dto.rank,
          description: dto.description,
        },
        create: {
          clientId,
          code: dto.code,
          name: dto.name,
          rank: dto.rank,
          description: dto.description,
        },
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new ConflictException(`Another tier already has rank ${dto.rank}`);
      }
      throw err;
    }
  }

  list(clientId: string) {
    return this.prisma.verificationTier.findMany({
      where: { clientId },
      orderBy: { rank: 'asc' },
    });
  }

  async remove(clientId: string, id: string) {
    const tier = await this.prisma.verificationTier.findFirst({
      where: { id, clientId },
      include: { _count: { select: { kycCases: true } } },
    });
    if (!tier) throw new NotFoundException(`Verification tier ${id} not found`);
    // Cases keep a hard reference to their tier for audit — retire a tier by
    // no longer using it rather than deleting it once cases exist.
    if (tier._count.kycCases) {
      throw new ConflictException(`Tier ${tier.code} is used by ${tier._count.kycCases} case(s) and cannot be deleted`);
    }
    await this.prisma.verificationTier.delete({ where: { id } });
    return { id, deleted: true };
  }

  async findByCode(clientId: string, code: string) {
    const tier = await this.prisma.verificationTier.findUnique({
      where: { clientId_code: { clientId, code } },
    });
    if (!tier) throw new NotFoundException(`Verification tier ${code} not found`);
    return tier;
  }
}
