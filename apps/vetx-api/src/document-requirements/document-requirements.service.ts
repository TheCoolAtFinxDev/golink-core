import { Injectable } from '@nestjs/common';
import { KybEntityType } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertDocumentRequirementDto } from './dto/upsert-document-requirement.dto';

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
        isMandatory: dto.isMandatory ?? true,
      },
      create: {
        clientId,
        entityType: dto.entityType,
        documentType: dto.documentType,
        label: dto.label,
        description: dto.description,
        isMandatory: dto.isMandatory ?? true,
      },
    });
  }

  list(clientId: string, entityType?: KybEntityType) {
    return this.prisma.documentRequirement.findMany({
      where: { clientId, entityType },
      orderBy: [{ entityType: 'asc' }, { documentType: 'asc' }],
    });
  }

  remove(clientId: string, id: string) {
    return this.prisma.documentRequirement.deleteMany({ where: { id, clientId } });
  }
}
