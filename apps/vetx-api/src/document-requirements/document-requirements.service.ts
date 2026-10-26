import { Injectable, NotFoundException } from '@nestjs/common';
import { KybEntityType, Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { resolveChecklist } from './checklist';
import { SetTierLevelDto, UpsertDocumentRequirementDto } from './dto/upsert-document-requirement.dto';

const tierLevelsInclude = {
  tierLevels: {
    select: {
      tierId: true,
      level: true,
      tier: { select: { code: true, name: true, rank: true } },
    },
  },
} satisfies Prisma.DocumentRequirementInclude;

@Injectable()
export class DocumentRequirementsService {
  constructor(private readonly prisma: PrismaService) {}

  upsert(clientId: string, dto: UpsertDocumentRequirementDto) {
    return this.prisma.documentRequirement.upsert({
      where: {
        clientId_entityType_documentType: {
          clientId,
          entityType: dto.entityType,
          documentType: dto.documentType,
        },
      },
      update: {
        label: dto.label,
        description: dto.description,
        level: dto.level,
      },
      create: {
        clientId,
        entityType: dto.entityType,
        documentType: dto.documentType,
        label: dto.label,
        description: dto.description,
        level: dto.level,
      },
      include: tierLevelsInclude,
    });
  }

  list(clientId: string, entityType?: KybEntityType) {
    return this.prisma.documentRequirement.findMany({
      where: { clientId, entityType },
      include: tierLevelsInclude,
      orderBy: [{ entityType: 'asc' }, { documentType: 'asc' }],
    });
  }

  remove(clientId: string, id: string) {
    return this.prisma.documentRequirement.deleteMany({
      where: { id, clientId },
    });
  }

  async setTierLevel(clientId: string, requirementId: string, tierId: string, dto: SetTierLevelDto) {
    await this.assertOwned(clientId, requirementId, tierId);
    await this.prisma.documentRequirementTierLevel.upsert({
      where: { requirementId_tierId: { requirementId, tierId } },
      update: { level: dto.level },
      create: { requirementId, tierId, level: dto.level },
    });
    return this.prisma.documentRequirement.findUniqueOrThrow({
      where: { id: requirementId },
      include: tierLevelsInclude,
    });
  }

  // Back to the requirement's default level for this tier.
  async clearTierLevel(clientId: string, requirementId: string, tierId: string) {
    await this.assertOwned(clientId, requirementId, tierId);
    await this.prisma.documentRequirementTierLevel.deleteMany({
      where: { requirementId, tierId },
    });
    return this.prisma.documentRequirement.findUniqueOrThrow({
      where: { id: requirementId },
      include: tierLevelsInclude,
    });
  }

  /** The checklist a new case for this entity type and tier would get. */
  async checklist(
    clientId: string,
    entityType: KybEntityType,
    tierId: string | null,
    db: Prisma.TransactionClient = this.prisma,
  ) {
    const requirements = await db.documentRequirement.findMany({
      where: { clientId, entityType },
      include: { tierLevels: { select: { tierId: true, level: true } } },
      orderBy: { documentType: 'asc' },
    });
    return resolveChecklist(requirements, tierId);
  }

  private async assertOwned(clientId: string, requirementId: string, tierId: string) {
    const [requirement, tier] = await Promise.all([
      this.prisma.documentRequirement.findFirst({
        where: { id: requirementId, clientId },
        select: { id: true },
      }),
      this.prisma.verificationTier.findFirst({
        where: { id: tierId, clientId },
        select: { id: true },
      }),
    ]);
    if (!requirement) throw new NotFoundException(`Document requirement ${requirementId} not found`);
    if (!tier) throw new NotFoundException(`Verification tier ${tierId} not found`);
  }
}
