import { Injectable, NotFoundException } from '@nestjs/common';
import { DocumentStatus, KycCaseStatus, KycDocumentType } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { ReviewDocumentDto } from '../kyc-cases/dto/review-document.dto';

// Staff-only cross-tenant reads for support purposes — unlike KycCasesService,
// clientId here is an optional filter, not a mandatory scope.
@Injectable()
export class AdminKycCasesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(opts: { clientId?: string; status?: KycCaseStatus; page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = { clientId: opts.clientId, status: opts.status };
    const [items, total] = await Promise.all([
      this.prisma.kycCase.findMany({
        where,
        include: { client: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.kycCase.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(id: string) {
    const kycCase = await this.prisma.kycCase.findUnique({
      where: { id },
      include: { client: { select: { id: true, name: true } }, webhookEvents: true, documents: true },
    });
    if (!kycCase) throw new NotFoundException(`KYC case ${id} not found`);
    return kycCase;
  }

  // Staff can review a document on any case — unlike KycCasesService's
  // client-scoped review, there's no ownership check here by design.
  async reviewDocument(caseId: string, documentType: KycDocumentType, dto: ReviewDocumentDto) {
    const kycCase = await this.prisma.kycCase.findUnique({ where: { id: caseId }, select: { id: true } });
    if (!kycCase) throw new NotFoundException(`KYC case ${caseId} not found`);

    return this.prisma.kycCaseDocument.update({
      where: { kycCaseId_documentType: { kycCaseId: caseId, documentType } },
      data: { status: dto.status as DocumentStatus, notes: dto.notes, reviewedAt: new Date() },
    });
  }
}
