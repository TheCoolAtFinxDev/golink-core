import { Injectable } from '@nestjs/common';
import { Decimal } from 'decimal.js';
import { BuiltCpsFile, CpsConfig, CpsItemInput, CpsTransactionRef } from './cps.types';

/**
 * CPS Version 1 fixed-width record length.
 * Every record (header, item, trailer) must be exactly 400 characters.
 */
const RECORD_LENGTH = 400;

/**
 * Builds a CPS Version 1 input file conforming to the Nedbank fixed-width spec.
 * Ported from the proven `TheCoolAtFinxDev/CPS` gateway — field widths/positions are
 * byte-for-byte Nedbank-spec-accurate and must not be altered.
 *
 * Reference spec: "CPS File Layout Version 1 Esw and Les explained v2.docx" (Lesotho/Eswatini
 * FCUBS), verified against Nedbank's QA sample for NEDLES0012. Both are Nedbank-confidential and
 * gitignored — kept in documentation/ locally and in Drive. Not the older Namibia/Globus "itf_4721"
 * spec, which predates 400-char records.
 *
 * Record structure (all records padded to 400 chars, separated by CRLF):
 *   01 — Header
 *   02 — Item (one per transaction)
 *   03 — Trailer
 */
@Injectable()
export class CpsFileBuilderService {
  /**
   * @param config          Per-merchant Nedbank contract config (MerchantPspConfig.config)
   * @param fileSequenceNo  6-digit sequential counter allocated for this file (1–999999)
   * @param items           Transactions to include in this file. Payments (9999) and collections
   *                        (0000) may be mixed in one Version 1 file. All must share the action date.
   */
  build(config: CpsConfig, fileSequenceNo: number, items: CpsItemInput[]): BuiltCpsFile {
    if (items.length === 0) throw new Error('A CPS file needs at least one item');
    if (!Number.isInteger(fileSequenceNo) || fileSequenceNo < 1 || fileSequenceNo > 999) {
      throw new Error(`CPS file sequence must be 1–999 (3-digit filename sequence), got ${fileSequenceNo}`);
    }
    const clientProfileNumber = config.clientProfileNumber;
    const actionDate = items[0].actionDate;
    if (items.some((item) => item.actionDate !== actionDate)) {
      throw new Error('All items in a CPS file must share one action date');
    }

    // 24-digit CPS file sequence number = clientProfileNo(10) + YYYYMMDD(8) + seqNo(6)
    const cpsFileSeqNo =
      clientProfileNumber.padStart(10, '0') +
      actionDate +
      fileSequenceNo.toString().padStart(6, '0');

    const fileName = this.fileNameFor(config, fileSequenceNo);

    // Account numbers are always written as exactly 16 digits (zero-left-padded)
    const nominatedAcc = config.nominatedAccountNumber.padStart(16, '0').slice(-16);
    const chargesAcc = (config.chargesAccountNumber ?? config.nominatedAccountNumber).padStart(16, '0').slice(-16);

    const transactionRefs: CpsTransactionRef[] = [];

    const itemLines = items.map((item, i) => {
      // Payment reference = 24-digit file seq + 10-digit transaction seq = 34 digits total
      const cpsPaymentRef = cpsFileSeqNo + (i + 1).toString().padStart(10, '0');
      transactionRefs.push({ internalReference: item.internalReference, cpsPaymentRef });
      return this.buildItemRecord(item, cpsPaymentRef, nominatedAcc, chargesAcc);
    });

    const totalAmount = items.reduce((sum, item) => sum.plus(new Decimal(item.amount)), new Decimal(0));

    const header = this.buildHeader(clientProfileNumber, cpsFileSeqNo, nominatedAcc, chargesAcc);
    const trailer = this.buildTrailer(items.length, totalAmount);

    // Records separated and terminated by CRLF (mainframe convention)
    const content = [header, ...itemLines, trailer].join('\r\n') + '\r\n';

    return {
      fileName,
      content,
      recordCount: items.length + 2,
      transactionRefs,
    };
  }

  // ---------------------------------------------------------------------------
  // File name
  // ---------------------------------------------------------------------------

  /**
   * Format: {prefix}.{clientIndicator}I{seq3}.D0.SQ320
   * Example: PNGG00.CDPACK.ICI038.D0.SQ320
   * Dictated exactly by the Nedbank CPS filename spec — must not be altered or "cleaned up".
   * {clientIndicator} is the 2-char file indicator on the client's CPS profile (IFSCPSID); 'I' marks
   * an input file; {seq3} must be unique for the day (may reset daily) and equal the last digits
   * of the header's file sequence number — a repeated name on the same day is NACKed as DUPLICATE.
   */
  fileNameFor(config: CpsConfig, sequenceNo: number): string {
    const seq = sequenceNo.toString().padStart(3, '0');
    return `${config.fileNamePrefix}.${config.clientIndicator}I${seq}.D0.SQ320`;
  }

  // ---------------------------------------------------------------------------
  // Header record (01) — 400 chars
  //   pos  1- 2 (len  2): '01'
  //   pos  3-12 (len 10): client profile number
  //   pos 13-36 (len 24): file sequence number
  //   pos 37-38 (len  2): file type '01'
  //   pos 39-54 (len 16): nominated account
  //   pos 55-70 (len 16): charges account
  //   pos 71-400(len330): filler spaces
  // ---------------------------------------------------------------------------
  private buildHeader(
    clientProfileNumber: string,
    cpsFileSeqNo: string,
    nominatedAcc: string,
    chargesAcc: string,
  ): string {
    let rec = '';
    rec += '01';
    rec += clientProfileNumber.padStart(10, '0');
    rec += cpsFileSeqNo.padStart(24, '0');
    rec += '01';
    rec += nominatedAcc;
    rec += chargesAcc;
    return rec.padEnd(RECORD_LENGTH, ' ');
  }

  // ---------------------------------------------------------------------------
  // Item record (02) — 400 chars
  //   pos   1-  2 (len  2): '02'
  //   pos   3- 18 (len 16): nominated account
  //   pos  19- 52 (len 34): payment reference (fileSeq24 + txSeq10)
  //   pos  53- 58 (len  6): destination branch code
  //   pos  59- 74 (len 16): destination account
  //   pos  75- 86 (len 12): amount in cents (zero-padded)
  //   pos  87- 94 (len  8): action date YYYYMMDD
  //   pos  95-124 (len 30): reference / narrative
  //   pos 125-154 (len 30): destination accountholder name (UPPER CASE)
  //   pos 155-158 (len  4): transaction type (0000=collection, 9999=payment)
  //   pos 159-160 (len  2): client type
  //   pos 161-176 (len 16): charges account
  //   pos 177-178 (len  2): service type
  //   pos 179-212 (len 34): original payment ref (spaces for file type 01)
  //   pos 213-400 (len188): BOP fields / filler
  // ---------------------------------------------------------------------------
  private buildItemRecord(
    item: CpsItemInput,
    cpsPaymentRef: string,
    nominatedAcc: string,
    chargesAcc: string,
  ): string {
    const amountCents = new Decimal(item.amount).mul(100).toFixed(0).padStart(12, '0').slice(-12);

    let rec = '';
    rec += '02';
    rec += nominatedAcc;
    rec += cpsPaymentRef.padStart(34, '0');
    rec += item.destinationBranchCode.padStart(6, '0').slice(-6);
    rec += item.destinationAccount.padStart(16, '0').slice(-16);
    rec += amountCents;
    rec += item.actionDate.slice(0, 8);
    rec += item.reference.slice(0, 30).padEnd(30, ' ');
    rec += item.destinationAccountName.toUpperCase().slice(0, 30).padEnd(30, ' ');
    rec += item.transactionType.padStart(4, '0').slice(-4);
    rec += (item.clientType ?? '01').padStart(2, '0').slice(-2);
    rec += chargesAcc;
    rec += (item.serviceType ?? '01').padStart(2, '0').slice(-2);
    rec += ' '.repeat(34);
    return rec.padEnd(RECORD_LENGTH, ' ');
  }

  // ---------------------------------------------------------------------------
  // Trailer record (03) — 400 chars
  //   pos  1-  2 (len  2): '03'
  //   pos  3- 10 (len  8): total transaction count
  //   pos 11- 28 (len 18): total value in cents (ABS)
  //   pos 29-284 (len256): hash total (not in use — spaces)
  //   pos285-319 (len 35): filler spaces
  //   pos320-400 (len 81): filler (padEnd)
  // ---------------------------------------------------------------------------
  private buildTrailer(transactionCount: number, totalAmount: Decimal): string {
    const totalCents = totalAmount.mul(100).toFixed(0).padStart(18, '0').slice(-18);

    let rec = '';
    rec += '03';
    rec += transactionCount.toString().padStart(8, '0');
    rec += totalCents;
    rec += ' '.repeat(256);
    rec += ' '.repeat(35);
    return rec.padEnd(RECORD_LENGTH, ' ');
  }
}
