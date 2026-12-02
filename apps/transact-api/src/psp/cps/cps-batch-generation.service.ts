import { BadRequestException, ConflictException, Injectable, Logger, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';
import { MerchantScope, merchantWhere } from '../../auth/merchant-scope';
import { businessDate } from '../../common/time.util';
import {
  CpsBatchStatus,
  CpsFileCategory,
  CpsFileDirection,
  CpsFileType,
  CpsParseStatus,
  CpsTransactionStatus,
  CpsTransactionType,
  Prisma,
} from '../../../generated/prisma';
import { CpsConfig, CpsItemInput } from './cps.types';
import { CpsFileBuilderService } from './cps-file-builder.service';
import { CpsSftpService } from './cps-sftp.service';

/** Filename sequence is 3 digits (…I001…I999) and must be unique per profile per business day. */
const MAX_DAILY_SEQUENCE = 999;

/** How far back generation looks for an already-filed identical payment. */
export const DUPLICATE_LOOKBACK_DAYS = 14;

export interface GenerateBatchOptions {
  merchantId: string;
  /** YYYYMMDD or YYYY-MM-DD. Defaults to today. Nedbank only processes files whose action date is
   *  the day they are received, so a future date can be generated (e.g. to email for review) but
   *  not uploaded. */
  actionDate?: string;
  /** Upload to SPEG after generating. Defaults to true. Refused when actionDate isn't today. */
  upload?: boolean;
  /** Release items even though they match another item in this file or one already sent in the
   *  last DUPLICATE_LOOKBACK_DAYS. Admin-only override for genuine repeat payments. */
  allowDuplicates?: boolean;
  /** Who/what triggered it — recorded in logs. */
  triggeredBy?: string;
}

export interface GeneratedBatchResult {
  batchId: string;
  fileName: string;
  actionDate: string;
  totalTransactions: number;
  totalAmount: string;
  status: CpsBatchStatus;
  uploaded: boolean;
  uploadError?: string;
  remotePath?: string;
}

/**
 * Groups a merchant's QUEUED CPS items into one Nedbank CPS Version 1 file.
 *
 * Collections are the core of the EFT rail: payments are accepted and queued throughout the day
 * (CpsPaymentProvider.execute) and released as a single multi-item file — either by the scheduled
 * run (CPS_BATCH_CRON) or an admin "Generate now".
 */
@Injectable()
export class CpsBatchGenerationService {
  private readonly logger = new Logger(CpsBatchGenerationService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly fileBuilder: CpsFileBuilderService,
    private readonly sftp: CpsSftpService,
  ) {}

  // ---------------------------------------------------------------------------
  // Queue
  // ---------------------------------------------------------------------------

  async listQueue(merchantId?: MerchantScope) {
    const items = await this.prisma.cpsTransaction.findMany({
      where: { status: CpsTransactionStatus.QUEUED, ...merchantWhere(merchantId) },
      orderBy: [{ actionDate: 'asc' }, { createdAt: 'asc' }],
      take: 1000,
      include: { paymentExecutions: { select: { paymentInstructionId: true }, take: 1 } },
    });
    const merchantIds = [...new Set(items.map((i) => i.merchantId).filter((id): id is string => !!id))];
    const merchants = await this.prisma.merchant.findMany({ where: { id: { in: merchantIds } }, select: { id: true, name: true } });
    const nameById = new Map(merchants.map((m) => [m.id, m.name]));
    return items.map(({ paymentExecutions, ...item }) => ({
      ...item,
      merchantName: item.merchantId ? nameById.get(item.merchantId) ?? null : null,
      paymentId: paymentExecutions[0]?.paymentInstructionId ?? item.internalReference,
    }));
  }

  /** Queued items that would pay the same beneficiary the same amount under the same reference as
   *  another item in this file, or as an item already filed (not failed/rejected) recently.
   *  Intake is idempotent per payment instruction; this catches the same payout submitted twice
   *  as two instructions — which Nedbank would otherwise pay twice. */
  private async findDuplicates(
    tx: Prisma.TransactionClient,
    merchantId: string,
    queued: Array<{ id: string; transactionType: CpsTransactionType; destinationBranchCode: string; destinationAccount: string; amount: Prisma.Decimal; narrative: string | null; batchId?: string | null }>,
  ): Promise<Array<{ cpsTransactionId: string; duplicateOf: string; inBatch: string | null }>> {
    // Normalised so cosmetic differences don't hide a duplicate: leading zeros on branch/account
    // (Nedbank zero-pads them in the file), case and runs of whitespace in the reference.
    const digits = (v: string) => v.trim().replace(/^0+(?=\d)/, '');
    const ref = (v: string | null) => (v ?? '').trim().replace(/\s+/g, ' ').toUpperCase();
    const key = (t: (typeof queued)[number]) =>
      [t.transactionType, digits(t.destinationBranchCode), digits(t.destinationAccount), t.amount.toFixed(2), ref(t.narrative)].join('|');

    const since = new Date(Date.now() - DUPLICATE_LOOKBACK_DAYS * 86_400_000);
    const filed = await tx.cpsTransaction.findMany({
      where: {
        merchantId,
        batchId: { not: null },
        // Not narrowed by account: zero-padded variants of the same account must still compare.
        status: { notIn: [CpsTransactionStatus.REJECTED, CpsTransactionStatus.FAILED, CpsTransactionStatus.UNPAID] },
        batch: { createdAt: { gte: since } },
      },
      include: { batch: { select: { fileName: true } } },
    });

    const seen = new Map<string, { id: string; fileName: string | null }>();
    for (const t of filed) seen.set(key(t), { id: t.id, fileName: t.batch?.fileName ?? null });

    const duplicates: Array<{ cpsTransactionId: string; duplicateOf: string; inBatch: string | null }> = [];
    for (const t of queued) {
      const k = key(t);
      const prior = seen.get(k);
      if (prior) duplicates.push({ cpsTransactionId: t.id, duplicateOf: prior.id, inBatch: prior.fileName });
      else seen.set(k, { id: t.id, fileName: null });
    }
    return duplicates;
  }

  /** Merchants with QUEUED items due on or before the date — what the scheduled run picks up. */
  async merchantsWithDueItems(actionDate = businessDate()): Promise<string[]> {
    const rows = await this.prisma.cpsTransaction.findMany({
      where: { status: CpsTransactionStatus.QUEUED, actionDate: { lte: actionDate }, merchantId: { not: null } },
      distinct: ['merchantId'],
      select: { merchantId: true },
    });
    return rows.map((r) => r.merchantId!);
  }

  // ---------------------------------------------------------------------------
  // Generate
  // ---------------------------------------------------------------------------

  async generate(options: GenerateBatchOptions): Promise<GeneratedBatchResult> {
    const today = businessDate();
    const actionDate = normaliseDate(options.actionDate) ?? today;
    if (actionDate < today) throw new BadRequestException(`Action date ${actionDate} is in the past (today is ${today})`);
    const upload = options.upload ?? true;
    if (upload && actionDate !== today) {
      throw new BadRequestException(
        `Nedbank only processes files whose action date is today (${today}); generate ${actionDate} without upload, or upload it on that day`,
      );
    }

    const pspConfig = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId: options.merchantId, rail: 'EFT' } },
    });
    if (!pspConfig || !pspConfig.isActive) throw new UnprocessableEntityException(`Merchant ${options.merchantId} has no active EFT (CPS) config`);
    const config = pspConfig.config as unknown as CpsConfig;
    assertConfig(config);

    // Names already on SPEG's /outbound (files there are never deleted on our side) — a same-day
    // name clash is rejected by Nedbank as a DUPLICATE file, so skip any sequence already used.
    const remoteNames = new Set(await this.sftp.listOutboundFiles());

    const built = await this.prisma.$transaction(async (tx) => {
      // Serialise generation per CPS profile so two runs can't take the same sequence/items.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${'cps:' + config.clientProfileNumber}))`;

      const queued = await tx.cpsTransaction.findMany({
        where: { merchantId: options.merchantId, status: CpsTransactionStatus.QUEUED, actionDate: { lte: actionDate } },
        orderBy: { createdAt: 'asc' },
      });
      if (queued.length === 0) {
        throw new UnprocessableEntityException(`No queued CPS items due on or before ${actionDate} for this merchant`);
      }

      if (!options.allowDuplicates) {
        const duplicates = await this.findDuplicates(tx, options.merchantId, queued);
        if (duplicates.length > 0) {
          throw new ConflictException({
            message:
              `${duplicates.length} queued CPS item(s) duplicate a payment in this file or one sent in the last ` +
              `${DUPLICATE_LOOKBACK_DAYS} days (same type, branch, account, amount and reference). Nothing was generated. ` +
              'Cancel the duplicates, or regenerate with allowDuplicates if they are genuine repeat payments.',
            duplicates,
          });
        }
      }

      const sequenceNo = await this.allocateSequence(tx, config, actionDate, remoteNames);

      const items: CpsItemInput[] = queued.map((t) => ({
        transactionType: t.transactionType === CpsTransactionType.CREDIT_9999 ? '9999' : '0000',
        destinationBranchCode: t.destinationBranchCode,
        destinationAccount: t.destinationAccount,
        destinationAccountName: t.destinationAccountName,
        amount: t.amount.toFixed(2),
        actionDate,
        reference: t.narrative,
        clientType: t.clientType ?? config.defaultClientType ?? '01',
        serviceType: t.serviceType,
        internalReference: t.internalReference,
      }));
      const file = this.fileBuilder.build(config, sequenceNo, items);
      const archivePath = await this.archive(actionDate, file.fileName, file.content);

      const debits = queued.filter((t) => t.transactionType === CpsTransactionType.DEBIT_0000).length;
      const fileType = debits === queued.length ? CpsFileType.COLLECTIONS : debits === 0 ? CpsFileType.PAYMENTS : CpsFileType.MIXED;
      const total = queued.reduce((sum, t) => sum.plus(t.amount), new Prisma.Decimal(0));
      const batchReference = `CPS.${config.clientProfileNumber}.${actionDate}.${sequenceNo.toString().padStart(6, '0')}`;

      const batch = await tx.cpsBatch.create({
        data: {
          merchantId: options.merchantId,
          clientBatchReference: batchReference,
          batchReference,
          fileName: file.fileName,
          fileSequenceNumber: sequenceNo,
          fileType,
          clientProfileNumber: config.clientProfileNumber,
          nominatedAccount: config.nominatedAccountNumber,
          chargesAccount: config.chargesAccountNumber ?? config.nominatedAccountNumber,
          totalTransactions: queued.length,
          totalAmount: total,
          requestedActionDate: actionDate,
          status: CpsBatchStatus.FILE_GENERATED,
        },
      });

      for (const [i, t] of queued.entries()) {
        const ref = file.transactionRefs[i].cpsPaymentRef;
        const claimed = await tx.cpsTransaction.updateMany({
          where: { id: t.id, status: CpsTransactionStatus.QUEUED },
          data: { batchId: batch.id, paymentReferenceNumber: ref, actionDate, status: CpsTransactionStatus.PENDING },
        });
        if (claimed.count !== 1) throw new ConflictException(`CPS item ${t.id} was claimed by another file — retry`);
        await tx.cpsStatusHistory.create({
          data: { transactionId: t.id, oldStatus: CpsTransactionStatus.QUEUED, newStatus: CpsTransactionStatus.PENDING, sourceFile: file.fileName, sourceRecordType: 'INPUT' },
        });
        await tx.paymentExecution.updateMany({ where: { cpsTransactionId: t.id }, data: { pspReference: ref } });
      }

      await tx.cpsFileLog.create({
        data: {
          batchId: batch.id,
          fileName: file.fileName,
          direction: CpsFileDirection.OUTBOUND,
          fileCategory: CpsFileCategory.INPUT,
          rawContentPath: archivePath,
          checksum: sha256(file.content),
          parseStatus: CpsParseStatus.SUCCESS,
        },
      });

      return { batch, total };
    }, { timeout: 30_000 });

    this.logger.log(
      `CPS file generated ${built.batch.fileName} merchant=${options.merchantId} items=${built.batch.totalTransactions} ` +
      `total=${built.total.toFixed(2)} actionDate=${actionDate} by=${options.triggeredBy ?? 'unknown'}`,
    );

    const result: GeneratedBatchResult = {
      batchId: built.batch.id,
      fileName: built.batch.fileName,
      actionDate,
      totalTransactions: built.batch.totalTransactions,
      totalAmount: built.total.toFixed(2),
      status: CpsBatchStatus.FILE_GENERATED,
      uploaded: false,
    };

    if (!upload) return result;

    try {
      const sent = await this.submit(built.batch.id);
      return { ...result, status: sent.status, uploaded: true, remotePath: sent.remotePath };
    } catch (err: unknown) {
      // The file is generated and archived; it stays FILE_GENERATED for a manual (re)submit.
      return { ...result, uploadError: (err as Error).message };
    }
  }

  // ---------------------------------------------------------------------------
  // Submit / download / discard
  // ---------------------------------------------------------------------------

  async submit(batchId: string): Promise<{ status: CpsBatchStatus; remotePath?: string }> {
    const batch = await this.prisma.cpsBatch.findUnique({ where: { id: batchId }, include: { files: true } });
    if (!batch) throw new NotFoundException(`CPS batch ${batchId} not found`);
    if (batch.status !== CpsBatchStatus.FILE_GENERATED) {
      throw new ConflictException(`Batch ${batch.fileName} is ${batch.status} — only FILE_GENERATED batches can be uploaded`);
    }
    const today = businessDate();
    if (batch.requestedActionDate !== today) {
      throw new UnprocessableEntityException(
        `Batch action date ${batch.requestedActionDate} is not today (${today}) — Nedbank would reject it (code 92/133). Discard and regenerate.`,
      );
    }

    const { content } = await this.readFile(batch);
    try {
      const sent = await this.sftp.sendOutboundFile(batch.fileName, content);
      await this.prisma.$transaction([
        this.prisma.cpsBatch.update({ where: { id: batch.id }, data: { status: CpsBatchStatus.SENT, sentAt: new Date(), errorSummary: null } }),
        this.prisma.cpsTransaction.updateMany({ where: { batchId: batch.id, status: CpsTransactionStatus.PENDING }, data: { status: CpsTransactionStatus.SENT } }),
      ]);
      this.logger.log(`CPS file uploaded ${batch.fileName} → ${sent.remotePath}${sent.mocked ? ' (mock)' : ''}`);
      return { status: CpsBatchStatus.SENT, remotePath: sent.remotePath };
    } catch (err: unknown) {
      const message = (err as Error).message;
      this.logger.error(`CPS upload failed batch=${batch.id} file=${batch.fileName}: ${message}`);
      await this.prisma.cpsBatch.update({ where: { id: batch.id }, data: { errorSummary: `Upload failed: ${message}`.slice(0, 1000) } });
      throw new UnprocessableEntityException(`CPS upload failed: ${message}`);
    }
  }

  async getFile(batchId: string): Promise<{ fileName: string; content: string }> {
    const batch = await this.prisma.cpsBatch.findUnique({ where: { id: batchId }, include: { files: true } });
    if (!batch) throw new NotFoundException(`CPS batch ${batchId} not found`);
    return this.readFile(batch);
  }

  /** Releases an un-uploaded batch's items back to the queue (e.g. Nedbank asked for a regenerate).
   *  The sequence number stays consumed — the next file for the day takes the next one. */
  async discard(batchId: string, reason = 'Discarded by admin') {
    const batch = await this.prisma.cpsBatch.findUnique({ where: { id: batchId } });
    if (!batch) throw new NotFoundException(`CPS batch ${batchId} not found`);
    if (batch.status !== CpsBatchStatus.FILE_GENERATED) {
      throw new ConflictException(`Batch ${batch.fileName} is ${batch.status} — only a batch that was never uploaded can be discarded`);
    }
    const released = await this.prisma.$transaction(async (tx) => {
      const items = await tx.cpsTransaction.findMany({ where: { batchId }, select: { id: true } });
      for (const item of items) {
        await tx.cpsStatusHistory.create({
          data: { transactionId: item.id, oldStatus: CpsTransactionStatus.PENDING, newStatus: CpsTransactionStatus.QUEUED, sourceFile: batch.fileName, reasonText: reason },
        });
        await tx.paymentExecution.updateMany({ where: { cpsTransactionId: item.id }, data: { pspReference: null } });
      }
      await tx.cpsTransaction.updateMany({
        where: { batchId },
        data: { batchId: null, paymentReferenceNumber: null, status: CpsTransactionStatus.QUEUED },
      });
      await tx.cpsBatch.update({ where: { id: batchId }, data: { status: CpsBatchStatus.FAILED, errorSummary: reason, completedAt: new Date() } });
      return items.length;
    });
    this.logger.log(`CPS batch ${batch.fileName} (${batch.requestedActionDate}) discarded — ${released} item(s) re-queued`);
    return { batchId, fileName: batch.fileName, requeued: released };
  }

  // ---------------------------------------------------------------------------
  // Internals
  // ---------------------------------------------------------------------------

  private async allocateSequence(
    tx: Prisma.TransactionClient,
    config: CpsConfig,
    actionDate: string,
    remoteNames: Set<string>,
  ): Promise<number> {
    const last = await tx.cpsFileSequence.findFirst({
      where: { clientProfileNumber: config.clientProfileNumber, businessDate: actionDate },
      orderBy: { sequenceNo: 'desc' },
    });
    let candidate = (last?.sequenceNo ?? 0) + 1;
    while (candidate <= MAX_DAILY_SEQUENCE && remoteNames.has(this.fileBuilder.fileNameFor(config, candidate))) {
      candidate += 1;
    }
    if (candidate > MAX_DAILY_SEQUENCE) {
      throw new UnprocessableEntityException(`CPS daily file limit (${MAX_DAILY_SEQUENCE}) reached for ${config.clientProfileNumber} on ${actionDate}`);
    }
    await tx.cpsFileSequence.create({
      data: { clientProfileNumber: config.clientProfileNumber, businessDate: actionDate, sequenceNo: candidate },
    });
    return candidate;
  }

  /** Archived by action date: the CPS filename has no date, so the same name recurs across days. */
  private async archive(actionDate: string, fileName: string, content: string): Promise<string> {
    const dir = path.join(archiveRoot(), 'outbound', actionDate);
    await fs.mkdir(dir, { recursive: true });
    const filePath = path.join(dir, fileName);
    await fs.writeFile(filePath, content, { encoding: 'utf8', flag: 'wx' }).catch(async (err: NodeJS.ErrnoException) => {
      if (err.code !== 'EEXIST') throw err;
      // A previous attempt that rolled back left the file behind — safe to replace.
      await fs.writeFile(filePath, content, 'utf8');
    });
    return filePath;
  }

  private async readFile(batch: { id: string; fileName: string; files: Array<{ direction: CpsFileDirection; fileCategory: CpsFileCategory; rawContentPath: string; checksum: string }> }) {
    const log = batch.files.find((f) => f.direction === CpsFileDirection.OUTBOUND && f.fileCategory === CpsFileCategory.INPUT);
    if (!log) throw new NotFoundException(`No outbound file recorded for batch ${batch.id}`);
    const content = await fs.readFile(log.rawContentPath, 'utf8').catch(() => {
      throw new NotFoundException(`Archived file for ${batch.fileName} is missing at ${log.rawContentPath}`);
    });
    if (sha256(content) !== log.checksum) {
      throw new ConflictException(`Archived file for ${batch.fileName} does not match its recorded checksum — refusing to use it`);
    }
    return { fileName: batch.fileName, content };
  }
}

function archiveRoot() {
  return process.env.CPS_LOCAL_ARCHIVE_DIR ?? '/tmp/cps-archive';
}

function sha256(content: string) {
  return createHash('sha256').update(content).digest('hex');
}

function normaliseDate(value?: string): string | undefined {
  if (!value) return undefined;
  const compact = value.replace(/-/g, '');
  if (!/^\d{8}$/.test(compact)) throw new BadRequestException(`actionDate must be YYYY-MM-DD or YYYYMMDD, got ${value}`);
  return compact;
}

function assertConfig(config: CpsConfig) {
  const missing = (['clientProfileNumber', 'nominatedAccountNumber', 'fileNamePrefix', 'clientIndicator'] as const).filter((k) => !config?.[k]);
  if (missing.length) throw new UnprocessableEntityException(`EFT config is missing: ${missing.join(', ')}`);
  if (!/^[A-Z0-9]{2}$/.test(config.clientIndicator)) {
    throw new UnprocessableEntityException(`EFT clientIndicator must be the 2-character file indicator from the CPS profile, got "${config.clientIndicator}"`);
  }
}
