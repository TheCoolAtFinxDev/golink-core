import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  DocumentStatus,
  KycCaseStatus,
  KycDocumentType,
} from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { CreateKycCaseDto } from './dto/create-kyc-case.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { SubmitDocumentDto } from './dto/submit-document.dto';

@Injectable()
export class KycCasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly webhooks: WebhooksService,
  ) {}

  async create(clientId: string, dto: CreateKycCaseDto) {
    // For a BUSINESS case with a kybEntityType, seed the case's document
    // checklist from the calling client's own DocumentRequirement config —
    // the case is born knowing exactly what's still outstanding.
    const requirements = dto.kybEntityType
      ? await this.prisma.documentRequirement.findMany({
          where: { clientId, entityType: dto.kybEntityType },
        })
      : [];

    return this.prisma.$transaction(async (tx) => {
      const kycCase = await tx.kycCase.create({
        data: {
          clientId,
          externalRef: dto.externalRef,
          subjectType: dto.subjectType,
          kybEntityType: dto.kybEntityType,
          verificationType: dto.verificationType,
          provider: dto.provider ?? 'BALLERINE',
          subject: dto.subject as object,
          status: KycCaseStatus.PENDING,
          correlationId: randomUUID(),
          documents: {
            create: requirements.map((r) => ({
              documentType: r.documentType,
              status: DocumentStatus.REQUIRED,
            })),
          },
        },
        include: { documents: true },
      });
      await this.webhooks.enqueue(tx, clientId, 'kyc_case.created', {
        kycCase,
      });
      return kycCase;
    });
  }

  async findAll(
    clientId: string,
    opts: {
      externalRef?: string;
      status?: KycCaseStatus;
      page?: number;
      pageSize?: number;
    },
  ) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = {
      clientId,
      externalRef: opts.externalRef,
      status: opts.status,
    };
    const [items, total] = await Promise.all([
      this.prisma.kycCase.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.kycCase.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(clientId: string, id: string) {
    const kycCase = await this.prisma.kycCase.findFirst({
      where: { id, clientId },
      include: { webhookEvents: true, documents: true },
    });
    if (!kycCase) throw new NotFoundException(`KYC case ${id} not found`);
    return kycCase;
  }

  async submitDocument(
    clientId: string,
    caseId: string,
    documentType: KycDocumentType,
    dto: SubmitDocumentDto,
  ) {
    const kycCase = await this.assertCaseOwnedByClient(clientId, caseId);
    return this.prisma.$transaction(async (tx) => {
      const document = await tx.kycCaseDocument.update({
        where: { kycCaseId_documentType: { kycCaseId: caseId, documentType } },
        data: {
          status: DocumentStatus.SUBMITTED,
          fileRef: dto.fileRef,
          notes: dto.notes,
          submittedAt: new Date(),
        },
      });
      await this.webhooks.enqueue(tx, clientId, 'kyc_case.document_submitted', {
        ...kycCase,
        document,
      });
      return document;
    });
  }

  async reviewDocument(
    clientId: string,
    caseId: string,
    documentType: KycDocumentType,
    dto: ReviewDocumentDto,
  ) {
    const kycCase = await this.assertCaseOwnedByClient(clientId, caseId);
    return this.prisma.$transaction(async (tx) => {
      const document = await tx.kycCaseDocument.update({
        where: { kycCaseId_documentType: { kycCaseId: caseId, documentType } },
        data: {
          status: dto.status as DocumentStatus,
          notes: dto.notes,
          reviewedAt: new Date(),
        },
      });
      await this.webhooks.enqueue(tx, clientId, 'kyc_case.document_reviewed', {
        ...kycCase,
        document,
      });
      return document;
    });
  }

  private async assertCaseOwnedByClient(clientId: string, caseId: string) {
    const kycCase = await this.prisma.kycCase.findFirst({
      where: { id: caseId, clientId },
      select: { id: true, externalRef: true },
    });
    if (!kycCase) throw new NotFoundException(`KYC case ${caseId} not found`);
    return { caseId: kycCase.id, externalRef: kycCase.externalRef };
  }
}
