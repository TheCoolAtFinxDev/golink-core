import { Injectable, Logger } from '@nestjs/common';
import { createHash } from 'node:crypto';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisPublisherService } from '../../events/redis-publisher.service';
import { WebhooksService } from '../../webhooks/webhooks.service';
import type {
  CpsBatchStatus as CpsBatchStatusType,
  CpsTransactionStatus as CpsTransactionStatusType,
} from '../../../generated/prisma';
import { CpsBatchStatus, CpsFileCategory, CpsFileDirection, CpsParseStatus, CpsTransactionStatus, PaymentStatus } from '../../../generated/prisma';
import { ParsedInboundRecord } from './cps.types';
import { CpsFileParserService } from './cps-file-parser.service';
import { CpsSftpService, InboundCategory } from './cps-sftp.service';
import { extractBillIdFromMetadata } from '../../payments/payment-bill-id.util';

const SUPPORTED_EXTENSIONS = new Set(['', '.txt', '.csv', '.tsv', '.psv', '.xlsx', '.xls']);
// Nedbank's own names: …{XX}A038.D0.SQ320 (ACK/NACK/unpaid), …D0.SQ152 (statement), sometimes with a
// date/time stamp appended by Connect Direct (…D0.SQ320.20241021.100505).
const NEDBANK_FILE_NAME = /\.SQ\d{3}(\.\d+)*$/i;

@Injectable()
export class CpsInboundProcessingService {
  private readonly logger = new Logger(CpsInboundProcessingService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly parserService: CpsFileParserService,
    private readonly sftpService: CpsSftpService,
    private readonly publisher: RedisPublisherService,
    private readonly webhooks: WebhooksService,
  ) {}

  /** Called by the scheduler once per poll tick. Lists each response folder, then downloads
   *  and processes only files not already recorded in CpsFileLog — avoids re-fetching bytes
   *  for files that stay on the server forever (no delete permission on the SFTP account). */
  async pollAndProcessAll(): Promise<void> {
    const folders = await this.sftpService.listInboundFolders();

    for (const folder of folders) {
      if (folder.files.length === 0) continue;

      const alreadyLogged = await this.prisma.cpsFileLog.findMany({
        where: { fileName: { in: folder.files } },
        select: { fileName: true, processedFlag: true },
      });
      const processedNames = new Set(alreadyLogged.filter((f) => f.processedFlag).map((f) => f.fileName));
      const pending = folder.files.filter((name) => !processedNames.has(name));

      if (pending.length === 0) continue;

      this.logger.log(`Fetching ${pending.length} unprocessed ${folder.category} file(s) from ${folder.path}`);

      for (const fileName of pending) {
        try {
          const content = await this.sftpService.downloadInboundFile(folder.path, fileName);
          await this.processFile(folder.category, fileName, content);
        } catch (err: unknown) {
          this.logger.error(`Failed to fetch/process ${folder.category} file ${fileName}: ${(err as Error).message}`);
        }
      }
    }
  }

  async processFile(category: InboundCategory, fileName: string, content: Buffer) {
    const checksum = this.sha256(content);
    const rawContentPath = await this.archive(category, fileName, content);

    // fileName isn't a hard DB-unique constraint (the Nedbank filename convention has no date
    // component, so the same string legitimately recurs across different business days) —
    // dedup looks at the most recent matching entry instead.
    const existingByName = await this.prisma.cpsFileLog.findFirst({
      where: { fileName },
      orderBy: { createdAt: 'desc' },
    });
    if (existingByName?.processedFlag) {
      return { fileName, skipped: true, reason: 'already_processed (filename)' };
    }

    // Checksum dedup: a resend of the same content under a different filename shouldn't reapply.
    const existingByChecksum = await this.prisma.cpsFileLog.findFirst({
      where: { checksum, processedFlag: true, fileName: { not: fileName } },
    });
    if (existingByChecksum) {
      if (existingByName) {
        await this.prisma.cpsFileLog.update({
          where: { id: existingByName.id },
          data: { processedFlag: true, processedAt: new Date(), parseStatus: CpsParseStatus.SUCCESS },
        });
      } else {
        await this.prisma.cpsFileLog.create({
          data: {
            fileName,
            direction: CpsFileDirection.INBOUND,
            fileCategory: this.mapCategory(category),
            rawContentPath,
            checksum,
            parseStatus: CpsParseStatus.SUCCESS,
            processedFlag: true,
            processedAt: new Date(),
          },
        });
      }
      return { fileName, skipped: true, reason: `already_processed (checksum matches ${existingByChecksum.fileName})` };
    }

    const fileLog = existingByName ?? await this.prisma.cpsFileLog.create({
      data: {
        fileName,
        direction: CpsFileDirection.INBOUND,
        fileCategory: this.mapCategory(category),
        rawContentPath,
        checksum,
        parseStatus: CpsParseStatus.PENDING,
      },
    });

    return this.runPipeline(category, fileName, content, fileLog.id);
  }

  /** Controlled reprocessing of an already-logged inbound file (e.g. after fixing a quarantine
   *  cause). Re-runs the same pipeline; applyPaymentOutcome's status-changed guard means any
   *  transaction whose outcome hasn't moved since the first pass won't re-fire events/webhooks. */
  async reprocessFile(fileLogId: string) {
    const fileLog = await this.prisma.cpsFileLog.findUnique({ where: { id: fileLogId } });
    if (!fileLog) throw new Error(`CpsFileLog ${fileLogId} not found`);
    if (!fileLog.rawContentPath) throw new Error(`CpsFileLog ${fileLogId} has no archived content to reprocess`);

    const content = await fs.readFile(fileLog.rawContentPath);
    const category = this.categoryFromFileCategory(fileLog.fileCategory);
    return this.runPipeline(category, fileLog.fileName, content, fileLog.id);
  }

  private async archive(category: InboundCategory, fileName: string, content: Buffer): Promise<string> {
    const archiveDir = path.join(process.env.CPS_LOCAL_ARCHIVE_DIR ?? '/tmp/cps-archive', 'inbound', category.toLowerCase());
    await fs.mkdir(archiveDir, { recursive: true });
    const archivePath = path.join(archiveDir, fileName);
    await fs.writeFile(archivePath, content);
    return archivePath;
  }

  private async runPipeline(category: InboundCategory, fileName: string, content: Buffer, fileLogId: string) {
    try {
      this.validateExtension(fileName);
      if (content.byteLength === 0) throw new Error(`Inbound file ${fileName} is empty`);

      const rawText = content.toString('utf8');
      const completeness = this.parserService.checkCompleteness(category, rawText);
      if (!completeness.complete) {
        await this.quarantine(fileLogId, `Incomplete file: ${completeness.reason}`);
        this.logger.error(`Quarantined ${fileName}: ${completeness.reason}`);
        return { fileName, category, processed: false, quarantined: true, reason: completeness.reason };
      }

      const records = this.parserService.parseBuffer(category, fileName, content);
      this.validateParsedRecords(category, fileName, records);

      const { applied, unmatched } = await this.applyRecords(fileName, category, records);

      if (unmatched.length > 0) {
        await this.prisma.cpsFileLog.update({
          where: { id: fileLogId },
          data: {
            parseStatus: CpsParseStatus.QUARANTINED,
            processedFlag: true,
            processedAt: new Date(),
            parseError: `${unmatched.length} record(s) had no matching CpsTransaction: ${unmatched.slice(0, 10).join(', ')}`,
          },
        });
        this.logger.error(`${fileName}: ${unmatched.length} uncorrelated record(s) quarantined for review — ${unmatched.join(', ')}`);
      } else {
        await this.prisma.cpsFileLog.update({
          where: { id: fileLogId },
          data: { parseStatus: CpsParseStatus.SUCCESS, processedFlag: true, processedAt: new Date(), parseError: null },
        });
      }

      return { fileName, category, processed: true, recordCount: records.length, matchedTransactions: applied, quarantinedRecords: unmatched.length };
    } catch (error) {
      await this.prisma.cpsFileLog.update({
        where: { id: fileLogId },
        data: { parseStatus: CpsParseStatus.FAILED, parseError: error instanceof Error ? error.message : String(error) },
      });
      this.logger.error(`Failed to process inbound file ${fileName}: ${error instanceof Error ? error.message : String(error)}`);
      return { fileName, category, processed: false, error: error instanceof Error ? error.message : String(error) };
    }
  }

  private async quarantine(fileLogId: string, reason: string) {
    await this.prisma.cpsFileLog.update({
      where: { id: fileLogId },
      data: { parseStatus: CpsParseStatus.QUARANTINED, parseError: reason },
    });
  }

  private validateExtension(fileName: string) {
    if (NEDBANK_FILE_NAME.test(fileName)) return;
    const ext = fileName.includes('.') ? fileName.slice(fileName.lastIndexOf('.')).toLowerCase() : '';
    if (!SUPPORTED_EXTENSIONS.has(ext)) {
      throw new Error(`Unsupported inbound file extension for ${fileName}`);
    }
  }

  private validateParsedRecords(category: InboundCategory, fileName: string, records: ParsedInboundRecord[]) {
    if (records.length === 0) {
      throw new Error(`Inbound file ${fileName} produced no parseable records`);
    }

    const errors: string[] = [];
    records.forEach((record) => {
      const rowLabel = record.rowNumber ? `row ${record.rowNumber}` : 'row ?';
      if (!record.status || record.status === 'UNKNOWN') {
        errors.push(`${rowLabel}: missing status`);
      }
      if (record.fileLevel) {
        if (!record.fileSequenceNumber?.trim()) errors.push(`${rowLabel}: file-level NACK without a header file sequence`);
        return;
      }
      if (category === 'STATEMENT') {
        if (!record.paymentReferenceNumber && !record.statementRef) {
          errors.push(`${rowLabel}: statement record requires paymentReferenceNumber or statementRef`);
        }
        return;
      }
      if (!record.paymentReferenceNumber) {
        errors.push(`${rowLabel}: missing paymentReferenceNumber`);
      }
    });

    if (errors.length > 0) {
      throw new Error(`Inbound file ${fileName} failed validation:\n  ${errors.join('\n  ')}`);
    }
  }

  // ---------------------------------------------------------------------------
  // Apply records: update CpsTransaction status, then recompute each affected
  // batch's aggregate status ONCE after all records in this file are applied —
  // NOT per-record, so an ACK for one transaction can't blindly overwrite a
  // batch status that a NACK/UNPAID for a different transaction already set.
  // ---------------------------------------------------------------------------

  private async applyRecords(
    sourceFile: string,
    category: InboundCategory,
    records: ParsedInboundRecord[],
  ): Promise<{ applied: number; unmatched: string[] }> {
    let applied = 0;
    const unmatched: string[] = [];
    const affectedBatchIds = new Set<string>();

    for (const record of records) {
      if (category === 'STATEMENT' && !record.paymentReferenceNumber) {
        // Statement lines are matched by narrative/statementRef, not paymentReferenceNumber —
        // out of scope for this pass (no narrative-based lookup exists yet); log and move on.
        this.logger.warn(`STATEMENT record in ${sourceFile} has no paymentReferenceNumber (statementRef=${record.statementRef}) — skipping match`);
        continue;
      }
      if (record.fileLevel) {
        const result = await this.applyFileLevelNack(sourceFile, record);
        if (result === null) unmatched.push(`file:${record.fileSequenceNumber}`);
        else applied += result;
        continue;
      }
      if (!record.paymentReferenceNumber) continue;

      const transaction = await this.prisma.cpsTransaction.findUnique({
        where: { paymentReferenceNumber: record.paymentReferenceNumber },
      });

      if (!transaction || !transaction.batchId) {
        unmatched.push(record.paymentReferenceNumber);
        continue;
      }
      const batchId = transaction.batchId;

      const nextCpsStatus = this.mapTransactionStatus(category, record.status);

      await this.prisma.$transaction(async (tx) => {
        await tx.cpsTransaction.update({
          where: { id: transaction.id },
          data: {
            status: nextCpsStatus,
            cpsStatus: record.status,
            rejectionReason: nextCpsStatus === CpsTransactionStatus.REJECTED ? (record.reasonText ?? record.reasonCode ?? transaction.rejectionReason) : transaction.rejectionReason,
            unpaidReason: nextCpsStatus === CpsTransactionStatus.UNPAID ? (record.reasonText ?? record.reasonCode ?? transaction.unpaidReason) : transaction.unpaidReason,
            externalStatementRef: record.statementRef ?? transaction.externalStatementRef,
          },
        });

        await tx.cpsStatusHistory.create({
          data: {
            transactionId: transaction.id,
            oldStatus: transaction.status,
            newStatus: nextCpsStatus,
            sourceFile,
            sourceRecordType: category,
            reasonCode: record.reasonCode,
            reasonText: record.reasonText,
          },
        });

        if (category === 'STATEMENT') {
          await tx.cpsReconciliation.upsert({
            where: { transactionId: transaction.id },
            create: {
              transactionId: transaction.id,
              statementRef: record.statementRef,
              matchedFlag: true,
              matchedAt: new Date(),
              settlementAmount: record.settlementAmount ? Number(record.settlementAmount) : undefined,
            },
            update: {
              statementRef: record.statementRef,
              matchedFlag: true,
              matchedAt: new Date(),
              settlementAmount: record.settlementAmount ? Number(record.settlementAmount) : undefined,
            },
          });
        }
      });

      await this.applyPaymentOutcome(transaction.transactionType === 'CREDIT_9999', transaction.id, transaction.status, nextCpsStatus, category);

      affectedBatchIds.add(batchId);
      applied += 1;
    }

    for (const batchId of affectedBatchIds) {
      await this.recomputeBatchStatus(batchId, category);
    }

    return { applied, unmatched };
  }

  /**
   * Business-rule note (flagged pending the authoritative Nedbank CPS settlement-semantics
   * spec, per the acceptance requirement that "an ACK must not be interpreted as settlement
   * or final payment unless the specification explicitly defines it that way"):
   *
   *   - NACK / UNPAID  → PaymentInstruction/PaymentExecution finalised FAILED.
   *   - ACK on a CREDIT (9999, payment) → finalised SUCCEEDED (funds have left GoLink's
   *     nominated account; treated as the actionable/final signal for outbound payments).
   *   - ACK on a DEBIT (0000, collection) → NOT finalised. Left PROCESSING — it may still
   *     bounce back UNPAID. Only STATEMENT (settlement confirmation) or a later UNPAID
   *     resolves it.
   *   - STATEMENT → finalises SUCCEEDED, but only if not already REJECTED/UNPAID/FAILED
   *     (a late-arriving statement line must not undo an earlier bounce).
   *
   * Only fires the Redis publish + webhook dispatch when the PaymentExecution's status
   * actually changes, so a controlled reprocess of an already-applied file can't double-fire.
   */
  private async applyPaymentOutcome(
    // Per item, not per batch: a Version 1 file may mix payments (9999) and collections (0000).
    isCredit: boolean,
    cpsTransactionId: string,
    previousCpsStatus: CpsTransactionStatusType,
    newCpsStatus: CpsTransactionStatusType,
    category: InboundCategory,
  ): Promise<void> {
    const execution = await this.prisma.paymentExecution.findFirst({
      where: { cpsTransactionId },
      orderBy: { attempt: 'desc' },
      include: { paymentInstruction: true },
    });
    if (!execution) return;

    let resolvedStatus: 'SUCCEEDED' | 'FAILED' | null = null;
    if (newCpsStatus === CpsTransactionStatus.REJECTED || newCpsStatus === CpsTransactionStatus.UNPAID) {
      resolvedStatus = 'FAILED';
    } else if (newCpsStatus === CpsTransactionStatus.ACCEPTED && isCredit) {
      resolvedStatus = 'SUCCEEDED';
    } else if (newCpsStatus === CpsTransactionStatus.SETTLED) {
      const terminalAlready = execution.status === 'FAILED';
      resolvedStatus = terminalAlready ? null : 'SUCCEEDED';
    }

    if (!resolvedStatus) return;

    const executionStatusChanged = execution.status !== (resolvedStatus === 'SUCCEEDED' ? 'SUCCESS' : 'FAILED');
    const paymentStatusChanged = execution.paymentInstruction.status !== resolvedStatus;
    if (!executionStatusChanged && !paymentStatusChanged) return; // idempotent reprocess — no-op

    await this.prisma.paymentExecution.update({
      where: { id: execution.id },
      data: { status: resolvedStatus === 'SUCCEEDED' ? 'SUCCESS' : 'FAILED', completedAt: new Date() },
    });
    await this.prisma.paymentInstruction.update({
      where: { id: execution.paymentInstructionId },
      data: { status: resolvedStatus as PaymentStatus },
    });

    await this.publisher.recordPaymentOutcome({
      paymentId: execution.paymentInstructionId,
      billId: extractBillIdFromMetadata(execution.paymentInstruction.metadata),
      merchantId: execution.paymentInstruction.merchantId,
      previousStatus: execution.paymentInstruction.status,
      newStatus: resolvedStatus,
      rail: 'EFT',
      pspReference: execution.pspReference ?? '',
      failureReason: resolvedStatus === 'FAILED' ? 'CPS ' + category : null,
    });

    await this.webhooks.dispatch(
      execution.paymentInstructionId,
      resolvedStatus === 'SUCCEEDED' ? 'payment.succeeded' : 'payment.failed',
    );
  }

  /** Whole input file rejected: reject the batch and every item in it. Returns items applied, or
   *  null when no batch matches the header file sequence (quarantined for review). */
  private async applyFileLevelNack(sourceFile: string, record: ParsedInboundRecord): Promise<number | null> {
    const seq = record.fileSequenceNumber ?? '';
    const profile = seq.slice(0, 10).replace(/^0+(?=.)/, '');
    const actionDate = seq.slice(10, 18);
    const sequenceNo = Number(seq.slice(18, 24));
    const candidates = await this.prisma.cpsBatch.findMany({
      where: { requestedActionDate: actionDate, fileSequenceNumber: sequenceNo, status: { notIn: [CpsBatchStatus.FAILED] } },
      include: { transactions: true },
    });
    const batch = candidates.find((b) => b.clientProfileNumber.padStart(10, '0') === seq.slice(0, 10) || b.clientProfileNumber === profile);
    if (!batch) return null;

    const reason = record.reasonText ? `File rejected: ${record.reasonText}` : 'File rejected by Nedbank (NACK)';
    for (const t of batch.transactions) {
      await this.prisma.$transaction([
        this.prisma.cpsTransaction.update({ where: { id: t.id }, data: { status: CpsTransactionStatus.REJECTED, cpsStatus: 'REJECTED', rejectionReason: reason } }),
        this.prisma.cpsStatusHistory.create({
          data: { transactionId: t.id, oldStatus: t.status, newStatus: CpsTransactionStatus.REJECTED, sourceFile, sourceRecordType: 'NACK', reasonText: reason },
        }),
      ]);
      await this.applyPaymentOutcome(t.transactionType === 'CREDIT_9999', t.id, t.status, CpsTransactionStatus.REJECTED, 'NACK');
    }
    await this.prisma.cpsBatch.update({
      where: { id: batch.id },
      data: { status: CpsBatchStatus.REJECTED, errorSummary: reason.slice(0, 1000), ackReceivedAt: new Date() },
    });
    return batch.transactions.length;
  }

  private async recomputeBatchStatus(batchId: string, sourceCategory: InboundCategory) {
    if (sourceCategory === 'NACK') {
      // A NACK response is a file-level rejection by Nedbank, not per-transaction —
      // always wins outright for this batch.
      await this.prisma.cpsBatch.update({ where: { id: batchId }, data: { status: CpsBatchStatus.REJECTED } });
      return;
    }

    const transactions = await this.prisma.cpsTransaction.findMany({ where: { batchId }, select: { status: true } });
    const total = transactions.length;
    const settled = transactions.filter((t) => t.status === CpsTransactionStatus.SETTLED).length;
    const accepted = transactions.filter((t) => t.status === CpsTransactionStatus.ACCEPTED || t.status === CpsTransactionStatus.SETTLED).length;
    const rejected = transactions.filter((t) => t.status === CpsTransactionStatus.REJECTED || t.status === CpsTransactionStatus.UNPAID).length;
    const unresolved = total - accepted - rejected;

    let status: CpsBatchStatusType;
    if (rejected === total) status = CpsBatchStatus.REJECTED;
    else if (settled === total) status = CpsBatchStatus.SETTLED;
    else if (accepted === total) status = CpsBatchStatus.ACK_RECEIVED;
    else if (unresolved === 0 || accepted > 0 || rejected > 0) status = CpsBatchStatus.PARTIALLY_ACCEPTED;
    else status = CpsBatchStatus.SENT;

    await this.prisma.cpsBatch.update({
      where: { id: batchId },
      data: {
        status,
        ...(status === CpsBatchStatus.ACK_RECEIVED ? { ackReceivedAt: new Date() } : {}),
        ...(status === CpsBatchStatus.SETTLED ? { completedAt: new Date() } : {}),
      },
    });
  }

  private mapCategory(category: InboundCategory) {
    const map: Record<InboundCategory, CpsFileCategory> = {
      ACK: CpsFileCategory.ACK,
      NACK: CpsFileCategory.NACK,
      UNPAID: CpsFileCategory.UNPAID,
      STATEMENT: CpsFileCategory.STATEMENT,
    };
    return map[category];
  }

  private categoryFromFileCategory(category: CpsFileCategory): InboundCategory {
    if (category === CpsFileCategory.ACK) return 'ACK';
    if (category === CpsFileCategory.NACK) return 'NACK';
    if (category === CpsFileCategory.UNPAID) return 'UNPAID';
    if (category === CpsFileCategory.STATEMENT) return 'STATEMENT';
    throw new Error(`CpsFileLog fileCategory ${category} is not a reprocessable inbound category`);
  }

  private mapTransactionStatus(category: InboundCategory, statusText: string): CpsTransactionStatusType {
    if (category === 'NACK') return CpsTransactionStatus.REJECTED;
    if (category === 'UNPAID') return CpsTransactionStatus.UNPAID;
    if (category === 'STATEMENT') return CpsTransactionStatus.SETTLED;

    // ACK: Nedbank writes exactly 'ACCEPTED' or 'REJECTED' (8 chars, spec pos 213-220)
    const normalised = statusText.trim().toUpperCase();
    if (normalised === 'REJECTED' || normalised.includes('FAIL') || normalised.includes('NACK')) {
      return CpsTransactionStatus.REJECTED;
    }
    return CpsTransactionStatus.ACCEPTED;
  }

  private sha256(content: Buffer) {
    return createHash('sha256').update(content).digest('hex');
  }
}
