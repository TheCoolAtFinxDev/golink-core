import { Injectable } from '@nestjs/common';
import { Decimal } from 'decimal.js';
import * as path from 'node:path';
import * as XLSX from 'xlsx';
import { ParsedInboundRecord } from './cps.types';

type FileCategory = 'ACK' | 'NACK' | 'UNPAID' | 'STATEMENT';

export interface CompletenessResult {
  /** false only for fixed-width files whose trailer doesn't match the parsed item records. */
  complete: boolean;
  expectedCount?: number;
  actualCount?: number;
  expectedTotalCents?: string;
  actualTotalCents?: string;
  reason?: string;
}

/**
 * Parses CPS Version 1 inbound response files.
 * Ported from the proven `TheCoolAtFinxDev/CPS` gateway.
 *
 * Supported formats:
 *   - Fixed-width (Nedbank native): ACK, NACK, UNPAID, STATEMENT
 *   - Delimited (CSV / TSV / PSV): all categories
 *   - Excel (.xlsx / .xls): all categories
 *
 * Fixed-width field positions follow the CPS Version 1 spec (1-indexed in spec,
 * converted to 0-indexed JS slice offsets below).
 */
@Injectable()
export class CpsFileParserService {
  parse(category: FileCategory, rawContent: string, _fileName?: string): ParsedInboundRecord[] {
    if (this.isDelimited(rawContent)) {
      return this.parseDelimited(category, rawContent);
    }
    return this.parseFixedWidth(category, rawContent);
  }

  parseBuffer(category: FileCategory, fileName: string, content: Buffer): ParsedInboundRecord[] {
    const ext = path.extname(fileName).toLowerCase();
    if (ext === '.xlsx' || ext === '.xls') {
      return this.parseWorkbook(category, content);
    }
    return this.parse(category, content.toString('utf8'), fileName);
  }

  /**
   * Verifies a fixed-width file's `03` trailer (item count + control total) matches what was
   * actually parsed, before any record is applied. Delimited/Excel formats have no trailer
   * record to check against, so they're always reported complete.
   */
  checkCompleteness(category: FileCategory, rawContent: string): CompletenessResult {
    if (this.isDelimited(rawContent)) return { complete: true };

    const lines = rawContent.split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean);

    if (category === 'STATEMENT') {
      // Statement files use FH/SH/TD/ST/FT — trailer totals aren't a simple count check here.
      return { complete: true };
    }

    const trailerLine = lines.find((l) => l.slice(0, 2) === '03');
    const itemLines = lines.filter((l) => l.slice(0, 2) === '02');

    if (!trailerLine) {
      return { complete: false, reason: 'No 03 trailer record found' };
    }

    // File-level NACK (input failed authentication — profile unknown, duplicate, bad trailer):
    // Nedbank returns only header + trailer (+ 04 security record), no item records.
    if (category === 'NACK' && itemLines.length === 0) {
      return { complete: true, expectedCount: 0, actualCount: 0 };
    }

    const actualCount = itemLines.length;
    const actualTotalCents = itemLines
      .reduce((sum, line) => sum.plus(new Decimal(line.slice(74, 86) || '0')), new Decimal(0))
      .toFixed(0)
      .padStart(18, '0');

    // UNPAID trailer: count(8) + total(18) at [2,28]. ACK/NACK trailer (FCUBS spec): rejected
    // count(8)/value(18), accepted count(8)/value(18), ORIGINAL count(8)/value(18) at [54,80],
    // status(8), reason(30). Items in an ACK/NACK are every item of the original file, so they
    // must match the "original" totals. The [2,28] layout is still accepted for ACK/NACK as a
    // fallback (older Globus-style responses).
    const layouts: Array<[number, number, number]> = category === 'UNPAID' ? [[2, 10, 28]] : [[54, 62, 80], [2, 10, 28]];
    let expectedCount = Number(trailerLine.slice(layouts[0][0], layouts[0][1]));
    let expectedTotalCents = trailerLine.slice(layouts[0][1], layouts[0][2]);
    let complete = false;
    for (const [a, b, c] of layouts) {
      const count = Number(trailerLine.slice(a, b));
      const total = trailerLine.slice(b, c);
      if (count === actualCount && total === actualTotalCents) {
        expectedCount = count;
        expectedTotalCents = total;
        complete = true;
        break;
      }
    }

    return {
      complete,
      expectedCount,
      actualCount,
      expectedTotalCents,
      actualTotalCents,
      ...(complete ? {} : { reason: `Trailer mismatch: expected ${expectedCount}/${expectedTotalCents}, got ${actualCount}/${actualTotalCents}` }),
    };
  }

  // ---------------------------------------------------------------------------
  // Fixed-width dispatch
  // ---------------------------------------------------------------------------

  private parseFixedWidth(category: FileCategory, rawContent: string): ParsedInboundRecord[] {
    const lines = rawContent.split(/\r?\n/).map((l) => l.trimEnd()).filter(Boolean);
    const records: ParsedInboundRecord[] = [];

    if (category === 'NACK' && !lines.some((l) => l.slice(0, 2) === '02')) {
      const fileLevel = this.parseFileLevelNack(lines);
      return fileLevel ? [fileLevel] : [];
    }

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];

      if (category === 'STATEMENT') {
        // Statement files use alpha record-type identifiers (FH/SH/TD/ST/FT), not 01/02/03
        const record = this.parseStatementLine(line, i + 1);
        if (record) records.push(record);
        continue;
      }

      // ACK / NACK / UNPAID: numeric record-type prefix
      //   '01' = file header  → skip
      //   '02' = item         → parse
      //   '03' = file trailer → skip
      //   '04' = file security record → skip
      const recordId = line.slice(0, 2);
      if (recordId !== '02') continue;

      const record = category === 'UNPAID'
        ? this.parseUnpaidItemLine(line, i + 1)
        : this.parseAckNackItemLine(category, line, i + 1);

      records.push(record);
    }

    return records;
  }

  // ---------------------------------------------------------------------------
  // ACK / NACK item record
  //
  // Spec positions (1-indexed) → JS slice (0-indexed):
  //   pos   3- 18 → slice[ 2, 18]: nominated account (16)
  //   pos  19- 52 → slice[18, 52]: payment reference number (34)  ← key match field
  //   pos  53- 58 → slice[52, 58]: destination branch code (6)
  //   pos  59- 74 → slice[58, 74]: destination account (16)
  //   pos  75- 86 → slice[74, 86]: amount (12)
  //   pos  87- 94 → slice[86, 94]: action date (8)
  //   pos  95-124 → slice[94,124]: reference (30)
  //   pos 125-154 → slice[124,154]: dest accountholder name (30)
  //   pos 155-158 → slice[154,158]: transaction type (4)
  //   pos 159-160 → slice[158,160]: client type (2)
  //   pos 161-176 → slice[160,176]: charges account (16)
  //   pos 177-178 → slice[176,178]: service type (2)
  //   pos 179-212 → slice[178,212]: original payment ref (34)
  //   pos 213-220 → slice[212,220]: transaction status (8) — ACCEPTED or REJECTED
  //   pos 221-318 → slice[220,318]: reason (98)
  // ---------------------------------------------------------------------------
  private parseAckNackItemLine(
    category: 'ACK' | 'NACK',
    line: string,
    rowNumber: number,
  ): ParsedInboundRecord {
    let status = line.slice(212, 220).trim();
    let reasonText = line.slice(220, 318).trim();
    if (status !== 'ACCEPTED' && status !== 'REJECTED') {
      // The spec samples don't pin whether the echoed item keeps its 400-wide BOP/filler area
      // before the status; fall back to the first status token after the service-type field.
      const tail = line.slice(178);
      const match = /\b(ACCEPTED|REJECTED)\b/.exec(tail);
      if (match) {
        status = match[1];
        reasonText = tail.slice(match.index + match[1].length).trim();
      }
    }
    return {
      recordType: category,
      paymentReferenceNumber: line.slice(18, 52).trim() || undefined,
      status:     status || 'UNKNOWN',
      reasonText: reasonText || undefined,
      rowNumber,
      raw: { line },
    };
  }

  /** Header (01) gives the 24-char file sequence; trailer (03) carries REJECTED + a reason. */
  private parseFileLevelNack(lines: string[]): ParsedInboundRecord | null {
    const header = lines.find((l) => l.slice(0, 2) === '01');
    const trailer = lines.find((l) => l.slice(0, 2) === '03');
    if (!header) return null;
    const statusMatch = trailer ? /(REJECTED|ACCEPTED)/i.exec(trailer) : null;
    return {
      recordType: 'NACK',
      fileLevel: true,
      fileSequenceNumber: header.slice(12, 36),
      status: statusMatch ? statusMatch[1].toUpperCase() : 'REJECTED',
      reasonText: statusMatch ? trailer!.slice(statusMatch.index + statusMatch[1].length).trim() || undefined : undefined,
      rowNumber: lines.indexOf(header) + 1,
      raw: { header, trailer },
    };
  }

  // ---------------------------------------------------------------------------
  // UNPAID item record
  //
  // Cumulative offsets (0-indexed, derived from spec field lengths):
  //   [0,  2]: record identifier '02'
  //   [2,  4]: record type (01=unpaid, 02=homeback, 03=redirect)
  //   [4, 38]: payment reference number (34)  ← key match field
  //   [38,46]: Nedbank reference number (8)
  //   [46,49]: rejecting-bank code (3)
  //   [49,55]: rejecting-bank branch code (6)
  //   [55,61]: new destination branch code (6)
  //   [61,77]: new destination account number (16)
  //   [77,78]: new destination account type (1)
  //   [78,86]: status (8)
  //   [86,186]: reason description (100)
  //   ...
  //   [250,252]: unpaid reason code (2)
  // ---------------------------------------------------------------------------
  private parseUnpaidItemLine(line: string, rowNumber: number): ParsedInboundRecord {
    return {
      recordType: 'UNPAID',
      paymentReferenceNumber: line.slice(4, 38).trim() || undefined,
      status:     line.slice(78, 86).trim() || 'UNKNOWN',
      reasonText: line.slice(86, 186).trim() || undefined,
      reasonCode: line.slice(250, 252).trim() || undefined,
      rowNumber,
      raw: { line },
    };
  }

  // ---------------------------------------------------------------------------
  // STATEMENT file
  //
  // Statement files use 152-char records with alpha record-type identifiers:
  //   FH = file header
  //   SH = statement header
  //   TD = transaction detail  ← only these carry transaction data
  //   ST = statement trailer
  //   FT = file trailer
  //
  // TD record layout (0-indexed, 152-char records):
  //   [0,  2]: 'TD'
  //   [2, 10]: transaction date YYYYMMDD
  //   [10,25]: amount (13.2 format, 15 chars)
  //   [25,26]: D/C sign
  //   [26,31]: service fee (5 chars, 3.2)
  //   [31,47]: rolling balance (16 chars, 14.2)
  //   [47,48]: D/C sign
  //   [48,56]: cheque number (8)
  //   [56,62]: statement code (6)
  //   [62,92]: Afrikaans description (30)
  //   [92,122]: English description (30)
  //   [122,152]: narrative (30)  ← used as statementRef for matching
  // ---------------------------------------------------------------------------
  private parseStatementLine(line: string, rowNumber: number): ParsedInboundRecord | null {
    const recordType = line.slice(0, 2);
    if (recordType !== 'TD') return null;

    const sign           = line.slice(25, 26).trim();
    const rawAmount      = line.slice(10, 25).trim();
    const settlementAmount = rawAmount ? (sign === 'D' ? `-${rawAmount}` : rawAmount) : undefined;

    return {
      recordType: 'STATEMENT',
      paymentReferenceNumber: undefined, // matched post-parse via narrative / statementRef
      status:           'SETTLED',
      settlementAmount,
      statementRef:     line.slice(122, 152).trim() || undefined,
      rowNumber,
      raw: { line },
    };
  }

  // ---------------------------------------------------------------------------
  // Delimited (CSV / TSV / PSV)
  // ---------------------------------------------------------------------------

  private parseDelimited(category: FileCategory, rawContent: string): ParsedInboundRecord[] {
    const lines = rawContent.split(/\r?\n/).filter(Boolean);
    if (lines.length < 2) return [];
    const delimiter = this.detectDelimiter(lines[0]);
    const headers   = lines[0].split(delimiter).map((v) => v.trim());
    return lines.slice(1).map((line, i) => {
      const values = line.split(delimiter).map((v) => v.trim());
      const row    = Object.fromEntries(headers.map((h, j) => [h, values[j] ?? '']));
      return this.parseStructuredRow(category, row, i + 2);
    });
  }

  // ---------------------------------------------------------------------------
  // Excel (.xlsx / .xls)
  // ---------------------------------------------------------------------------

  private parseWorkbook(category: FileCategory, content: Buffer): ParsedInboundRecord[] {
    const workbook = XLSX.read(content, { type: 'buffer' });
    const sheet    = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet) return [];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' }) as Array<Record<string, unknown>>;
    return rows.map((row, i) => this.parseStructuredRow(category, row, i + 2));
  }

  private parseStructuredRow(
    category: FileCategory,
    row: Record<string, unknown>,
    rowNumber: number,
  ): ParsedInboundRecord {
    const get = (...keys: string[]) => {
      const entry = Object.entries(row).find(([k]) =>
        keys.some((key) => k.toLowerCase().replace(/[\s_-]/g, '') === key),
      );
      return entry?.[1] ? String(entry[1]).trim() : undefined;
    };

    return {
      recordType:            category,
      paymentReferenceNumber: get('paymentreference', 'paymentreferencenumber', 'paymentref', 'reference', 'ref'),
      status:                get('status', 'transactionstatus', 'result') ?? 'UNKNOWN',
      reasonCode:            get('reasoncode', 'code'),
      reasonText:            get('reason', 'reasontext', 'description', 'message'),
      settlementAmount:      get('settlementamount', 'amount', 'paidamount'),
      statementRef:          get('statementref', 'statementreference', 'statement'),
      rowNumber,
      raw: row,
    };
  }

  // ---------------------------------------------------------------------------
  // Helpers
  // ---------------------------------------------------------------------------

  private detectDelimiter(line: string): string {
    if (line.includes('|'))  return '|';
    if (line.includes('\t')) return '\t';
    return ',';
  }

  private isDelimited(rawContent: string): boolean {
    const first = rawContent.split(/\r?\n/).find((l) => l.trim().length > 0);
    return Boolean(first && (first.includes(',') || first.includes('|') || first.includes('\t')));
  }
}
