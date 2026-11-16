import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { createHash, randomUUID } from 'node:crypto';
import {
  DocumentStatus,
  KybEntityType,
  KycCaseStatus,
  KycDocumentType,
  KycSubjectType,
  Prisma,
  RequirementLevel,
} from '../../generated/prisma';
import { DocumentRequirementsService } from '../document-requirements/document-requirements.service';
import { PrismaService } from '../prisma/prisma.service';
import { VerificationTiersService } from '../verification-tiers/verification-tiers.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { CaseScope, scopeActorType, scopeWhere } from './case-scope';
import { DECISION_TO_STATUS, OPEN_CASE_STATUSES, evaluateDecision } from './decision-rules';
import { CreateKycCaseDto } from './dto/create-kyc-case.dto';
import { DecideKycCaseDto } from './dto/decide-kyc-case.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { SubmitDocumentDto } from './dto/submit-document.dto';

const tierSelect = {
  select: { id: true, code: true, name: true, rank: true },
} as const;

// Shared by the API-key, client-portal and staff controllers — every path
// that changes a case goes through here so webhooks and the decision audit
// trail can't be bypassed.
@Injectable()
export class KycCasesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly webhooks: WebhooksService,
    private readonly requirements: DocumentRequirementsService,
    private readonly tiers: VerificationTiersService,
  ) {}

  /**
   * Create with an Idempotency-Key: the first request with a key creates the
   * case; a retry with the same key and the same body gets that case back
   * (`replayed: true`); the same key with a different body is a 409. Two
   * concurrent first requests race on the unique (clientId, key) index — the
   * loser's transaction rolls back (no duplicate case) and it replays.
   */
  async createIdempotent(clientId: string, dto: CreateKycCaseDto, key: string) {
    const requestHash = hashRequest(dto);
    const replay = await this.findReplay(clientId, key, requestHash);
    if (replay) return { kycCase: replay, replayed: true };
    try {
      return { kycCase: await this.create(clientId, dto, { key, requestHash }), replayed: false };
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        const raced = await this.findReplay(clientId, key, requestHash);
        if (raced) return { kycCase: raced, replayed: true };
      }
      throw err;
    }
  }

  private async findReplay(clientId: string, key: string, requestHash: string) {
    const existing = await this.prisma.idempotencyKey.findUnique({
      where: { clientId_key: { clientId, key } },
    });
    if (!existing) return null;
    if (existing.requestHash !== requestHash) {
      throw new ConflictException({
        message: 'Idempotency-Key was already used with a different request body',
        code: 'idempotency_key_reused',
      });
    }
    return this.prisma.kycCase.findUniqueOrThrow({
      where: { id: existing.kycCaseId },
      include: { documents: true, tier: tierSelect },
    });
  }

  async create(clientId: string, dto: CreateKycCaseDto, idempotency?: { key: string; requestHash: string }) {
    const entityType = resolveEntityType(dto.subjectType, dto.kybEntityType);
    const tier = dto.tierCode ? await this.tiers.findByCode(clientId, dto.tierCode) : null;
    // Seed the case's document checklist from the calling client's own
    // requirement config for this entity type, resolved for the case's tier —
    // the case is born knowing what's outstanding.
    const checklist = entityType ? await this.requirements.checklist(clientId, entityType, tier?.id ?? null) : [];

    return this.prisma.$transaction(async (tx) => {
      const kycCase = await tx.kycCase.create({
        data: {
          clientId,
          externalRef: dto.externalRef,
          subjectType: dto.subjectType,
          kybEntityType: entityType,
          tierId: tier?.id,
          verificationType: dto.verificationType,
          provider: dto.provider ?? 'BALLERINE',
          subject: dto.subject as object,
          status: KycCaseStatus.PENDING,
          correlationId: randomUUID(),
          documents: {
            create: checklist.map((item) => ({
              documentType: item.documentType,
              label: item.label,
              level: item.level,
              status: DocumentStatus.REQUIRED,
            })),
          },
        },
        include: { documents: true, tier: tierSelect },
      });
      if (idempotency) {
        await tx.idempotencyKey.create({
          data: { clientId, key: idempotency.key, requestHash: idempotency.requestHash, kycCaseId: kycCase.id },
        });
      }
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
    const pageSize = opts.pageSize && opts.pageSize > 0 ? Math.min(opts.pageSize, 100) : 20;
    const where = {
      clientId,
      externalRef: opts.externalRef,
      status: opts.status,
    };
    const [items, total] = await Promise.all([
      this.prisma.kycCase.findMany({
        where,
        include: { tier: tierSelect },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.kycCase.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(scope: CaseScope, id: string) {
    const kycCase = await this.prisma.kycCase.findFirst({
      where: { id, ...scopeWhere(scope) },
      include: {
        client: { select: { id: true, name: true } },
        tier: tierSelect,
        webhookEvents: true,
        documents: { orderBy: { documentType: 'asc' } },
        decisions: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!kycCase) throw new NotFoundException(`KYC case ${id} not found`);
    return kycCase;
  }

  async submitDocument(scope: CaseScope, caseId: string, documentType: KycDocumentType, dto: SubmitDocumentDto) {
    const kycCase = await this.findOpenCase(scope, caseId);
    return this.prisma.$transaction(async (tx) => {
      const document = await this.updateDocument(tx, caseId, documentType, {
        status: DocumentStatus.SUBMITTED,
        fileRef: dto.fileRef,
        notes: dto.notes,
        submittedAt: new Date(),
      });
      await this.webhooks.enqueue(tx, kycCase.clientId, 'kyc_case.document_submitted', {
        caseId,
        externalRef: kycCase.externalRef,
        document,
      });
      return document;
    });
  }

  async reviewDocument(scope: CaseScope, caseId: string, documentType: KycDocumentType, dto: ReviewDocumentDto) {
    const kycCase = await this.findOpenCase(scope, caseId);
    return this.prisma.$transaction(async (tx) => {
      const document = await this.updateDocument(tx, caseId, documentType, {
        status: dto.status as DocumentStatus,
        notes: dto.notes,
        reviewedAt: new Date(),
      });
      await this.webhooks.enqueue(tx, kycCase.clientId, 'kyc_case.document_reviewed', {
        caseId,
        externalRef: kycCase.externalRef,
        document,
      });
      return document;
    });
  }

  /**
   * Move an open case to a different tier of its client and rebuild its
   * checklist for that tier. Documents already submitted keep their
   * status/fileRef; only their level changes. Untouched (REQUIRED) items the
   * new tier doesn't need are removed; submitted ones are kept as NOT_REQUIRED.
   */
  async changeTier(scope: CaseScope, caseId: string, tierCode: string) {
    const kycCase = await this.findOpenCase(scope, caseId);
    const tier = await this.tiers.findByCode(kycCase.clientId, tierCode);
    const checklist = kycCase.kybEntityType
      ? await this.requirements.checklist(kycCase.clientId, kycCase.kybEntityType, tier.id)
      : [];

    return this.prisma.$transaction(async (tx) => {
      await tx.kycCase.update({
        where: { id: caseId },
        data: { tierId: tier.id },
      });
      const existing = await tx.kycCaseDocument.findMany({
        where: { kycCaseId: caseId },
      });
      const wanted = new Set(checklist.map((item) => item.documentType));

      for (const item of checklist) {
        await tx.kycCaseDocument.upsert({
          where: {
            kycCaseId_documentType: {
              kycCaseId: caseId,
              documentType: item.documentType,
            },
          },
          update: { level: item.level, label: item.label },
          create: {
            kycCaseId: caseId,
            documentType: item.documentType,
            label: item.label,
            level: item.level,
          },
        });
      }
      for (const doc of existing.filter((d) => !wanted.has(d.documentType))) {
        if (doc.status === DocumentStatus.REQUIRED) {
          await tx.kycCaseDocument.delete({ where: { id: doc.id } });
        } else {
          await tx.kycCaseDocument.update({
            where: { id: doc.id },
            data: { level: RequirementLevel.NOT_REQUIRED },
          });
        }
      }

      const updated = await tx.kycCase.findUniqueOrThrow({
        where: { id: caseId },
        include: {
          documents: { orderBy: { documentType: 'asc' } },
          tier: tierSelect,
        },
      });
      await this.webhooks.enqueue(tx, kycCase.clientId, 'kyc_case.tier_changed', {
        caseId,
        externalRef: kycCase.externalRef,
        tier: updated.tier,
        documents: updated.documents,
      });
      return updated;
    });
  }

  async decide(scope: CaseScope, caseId: string, dto: DecideKycCaseDto) {
    const kycCase = await this.findScopedCase(scope, caseId);

    return this.prisma.$transaction(async (tx) => {
      const documents = await tx.kycCaseDocument.findMany({
        where: { kycCaseId: caseId },
      });
      const evaluation = evaluateDecision(kycCase.status, documents, dto.decision);
      if (!evaluation.allowed) {
        if (evaluation.reason === 'CASE_CLOSED') {
          throw new ConflictException(`Case is already ${kycCase.status}; open a new case to re-verify`);
        }
        throw new ConflictException({
          message: 'Cannot approve: mandatory blocking documents are not verified',
          blocking: evaluation.blocking,
        });
      }

      const status = DECISION_TO_STATUS[dto.decision];
      const isFinal = status !== KycCaseStatus.IN_REVIEW;
      // Status guard in the WHERE makes two concurrent decisions safe: the
      // loser updates zero rows instead of overwriting a final decision.
      const { count } = await tx.kycCase.updateMany({
        where: { id: caseId, status: { in: OPEN_CASE_STATUSES } },
        data: {
          status,
          decisionStatus: dto.decision,
          riskScore: dto.riskScore,
          completedAt: isFinal ? new Date() : undefined,
          decisionPayload: {
            reason: dto.reason ?? null,
            outstanding: evaluation.outstanding,
          } as unknown as Prisma.InputJsonValue,
        },
      });
      if (!count) throw new ConflictException('Case was decided concurrently; reload and retry');

      const decision = await tx.kycCaseDecision.create({
        data: {
          kycCaseId: caseId,
          decision: dto.decision,
          reason: dto.reason,
          actorType: scopeActorType(scope),
          actorId: scope.actorId,
          tierId: kycCase.tierId,
          riskScore: dto.riskScore,
          outstanding: evaluation.outstanding as unknown as Prisma.InputJsonValue,
        },
      });
      const updated = await tx.kycCase.findUniqueOrThrow({
        where: { id: caseId },
        include: {
          documents: { orderBy: { documentType: 'asc' } },
          tier: tierSelect,
        },
      });

      await this.webhooks.enqueue(tx, kycCase.clientId, 'kyc_case.decided', {
        caseId,
        externalRef: kycCase.externalRef,
        status: updated.status,
        decision: dto.decision,
        reason: dto.reason ?? null,
        riskScore: dto.riskScore ?? null,
        tier: updated.tier,
        outstanding: evaluation.outstanding,
        decidedBy: decision.actorType,
        decidedAt: decision.createdAt,
      });
      return { ...updated, decision };
    });
  }

  private async findScopedCase(scope: CaseScope, caseId: string) {
    const kycCase = await this.prisma.kycCase.findFirst({
      where: { id: caseId, ...scopeWhere(scope) },
      select: {
        id: true,
        clientId: true,
        externalRef: true,
        status: true,
        tierId: true,
        kybEntityType: true,
      },
    });
    if (!kycCase) throw new NotFoundException(`KYC case ${caseId} not found`);
    return kycCase;
  }

  private async findOpenCase(scope: CaseScope, caseId: string) {
    const kycCase = await this.findScopedCase(scope, caseId);
    if (!OPEN_CASE_STATUSES.includes(kycCase.status)) {
      throw new ConflictException(`Case is already ${kycCase.status}; it can no longer be changed`);
    }
    return kycCase;
  }

  private async updateDocument(
    tx: Prisma.TransactionClient,
    caseId: string,
    documentType: KycDocumentType,
    data: Prisma.KycCaseDocumentUpdateInput,
  ) {
    try {
      return await tx.kycCaseDocument.update({
        where: { kycCaseId_documentType: { kycCaseId: caseId, documentType } },
        data,
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2025') {
        throw new NotFoundException(`${documentType} is not on this case's checklist`);
      }
      throw err;
    }
  }
}

// INDIVIDUAL subjects always use the INDIVIDUAL checklist; BUSINESS subjects
// need a business entity type to get one (none means no checklist).
export function resolveEntityType(subjectType: KycSubjectType, entityType?: KybEntityType): KybEntityType | undefined {
  if (subjectType === KycSubjectType.INDIVIDUAL) {
    if (entityType && entityType !== KybEntityType.INDIVIDUAL) {
      throw new BadRequestException(`kybEntityType ${entityType} is not valid for an INDIVIDUAL subject`);
    }
    return KybEntityType.INDIVIDUAL;
  }
  if (entityType === KybEntityType.INDIVIDUAL) {
    throw new BadRequestException('kybEntityType INDIVIDUAL is only valid for an INDIVIDUAL subject');
  }
  return entityType;
}

// Key order in the body shouldn't make a retry look like a different request.
export function hashRequest(value: unknown): string {
  return createHash('sha256').update(stableStringify(value)).digest('hex');
}

function stableStringify(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${stableStringify(v)}`).join(',')}}`;
  }
  return JSON.stringify(value);
}
