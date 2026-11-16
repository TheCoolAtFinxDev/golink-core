import { CpsFileParserService } from './cps-file-parser.service';

// Builds a synthetic 400-char ACK/NACK/UNPAID '02' item line using the exact offsets the
// parser reads from (see cps-file-parser.service.ts field-position comments).
function ackNackLine(opts: { paymentReferenceNumber: string; status: string; reasonText?: string }): string {
  let rec = '02';
  rec += '0'.repeat(16); // nominated account [2,18]
  rec += opts.paymentReferenceNumber.padStart(34, '0'); // [18,52]
  rec += '0'.repeat(6); // destination branch code [52,58]
  rec += '0'.repeat(16); // destination account [58,74]
  rec += '0'.repeat(12); // amount [74,86]
  rec += '20260224'; // action date [86,94]
  rec += ' '.repeat(30); // reference [94,124]
  rec += ' '.repeat(30); // dest accountholder name [124,154]
  rec += '9999'; // transaction type [154,158]
  rec += '02'; // client type [158,160]
  rec += '0'.repeat(16); // charges account [160,176]
  rec += '01'; // service type [176,178]
  rec += ' '.repeat(34); // original payment ref [178,212]
  rec += opts.status.padEnd(8, ' '); // status [212,220]
  rec += (opts.reasonText ?? '').padEnd(98, ' '); // reason [220,318]
  return rec.padEnd(400, ' ');
}

function unpaidLine(opts: { paymentReferenceNumber: string; status: string; reasonText?: string; reasonCode?: string }): string {
  let rec = '02';
  rec += '01'; // record type [2,4]
  rec += opts.paymentReferenceNumber.padStart(34, '0'); // [4,38]
  rec += '0'.repeat(8); // nedbank ref [38,46]
  rec += '0'.repeat(3); // rejecting bank code [46,49]
  rec += '0'.repeat(6); // rejecting bank branch [49,55]
  rec += '0'.repeat(6); // new dest branch [55,61]
  rec += '0'.repeat(16); // new dest account [61,77]
  rec += '0'; // new dest account type [77,78]
  rec += opts.status.padEnd(8, ' '); // status [78,86]
  rec += (opts.reasonText ?? '').padEnd(100, ' '); // reason [86,186]
  rec += ' '.repeat(64); // filler up to [250]
  rec += (opts.reasonCode ?? '').padEnd(2, ' '); // reason code [250,252]
  return rec.padEnd(400, ' ');
}

function trailer(count: number, totalCents: string): string {
  return `03${count.toString().padStart(8, '0')}${totalCents.padStart(18, '0')}`.padEnd(400, ' ');
}

describe('CpsFileParserService', () => {
  const parser = new CpsFileParserService();

  it('parses an ACK item record, extracting the payment reference and status', () => {
    const line = ackNackLine({ paymentReferenceNumber: '123456789012345678901234567890ABCD', status: 'ACCEPTED' });
    const records = parser.parse('ACK', `01header\r\n${line}\r\n03trailer`);

    expect(records).toHaveLength(1);
    expect(records[0].recordType).toBe('ACK');
    expect(records[0].status).toBe('ACCEPTED');
    expect(records[0].paymentReferenceNumber).toBe('123456789012345678901234567890ABCD'.padStart(34, '0'));
  });

  it('finds the item status even when it is echoed after the 400-wide input record', () => {
    const base = ackNackLine({ paymentReferenceNumber: 'REF-9', status: '' }).slice(0, 212);
    const line = base + ' '.repeat(188) + 'REJECTED' + ' NO MATCH ON NOMINATED ACCOUNT';
    const [record] = parser.parse('ACK', line);
    expect(record.status).toBe('REJECTED');
    expect(record.reasonText).toBe('NO MATCH ON NOMINATED ACCOUNT');
  });

  it('parses a NACK item record, extracting the rejection reason', () => {
    const line = ackNackLine({ paymentReferenceNumber: 'REF-1', status: 'REJECTED', reasonText: 'Invalid account' });
    const records = parser.parse('NACK', line);

    expect(records[0].status).toBe('REJECTED');
    expect(records[0].reasonText).toBe('Invalid account');
  });

  it('parses an UNPAID item record with its reason code', () => {
    const line = unpaidLine({ paymentReferenceNumber: 'REF-2', status: 'UNPAID', reasonText: 'Insufficient funds', reasonCode: '01' });
    const records = parser.parse('UNPAID', line);

    expect(records[0].recordType).toBe('UNPAID');
    expect(records[0].paymentReferenceNumber).toBe('REF-2'.padStart(34, '0'));
    expect(records[0].reasonText).toBe('Insufficient funds');
    expect(records[0].reasonCode).toBe('01');
  });

  it('parses delimited (CSV) inbound files regardless of category', () => {
    const csv = 'paymentReference,status,reason\nREF-3,ACCEPTED,\nREF-4,REJECTED,Bad branch code\n';
    const records = parser.parse('ACK', csv);

    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({ paymentReferenceNumber: 'REF-3', status: 'ACCEPTED' });
    expect(records[1]).toMatchObject({ paymentReferenceNumber: 'REF-4', status: 'REJECTED', reasonText: 'Bad branch code' });
  });

  describe('checkCompleteness', () => {
    it('reports complete when the trailer count and total match the parsed items', () => {
      const line1 = ackNackLine({ paymentReferenceNumber: 'REF-1', status: 'ACCEPTED' });
      // amount field is all zeros in our fixture lines, so total cents = 0
      const rawContent = ['01header', line1, trailer(1, '0')].join('\r\n');

      expect(parser.checkCompleteness('ACK', rawContent)).toEqual({
        complete: true,
        expectedCount: 1,
        actualCount: 1,
        expectedTotalCents: '0'.padStart(18, '0'),
        actualTotalCents: '0'.padStart(18, '0'),
      });
    });

    it('reports incomplete when the trailer count does not match the parsed items', () => {
      const line1 = ackNackLine({ paymentReferenceNumber: 'REF-1', status: 'ACCEPTED' });
      const rawContent = ['01header', line1, trailer(2, '0')].join('\r\n'); // trailer claims 2, only 1 present

      const result = parser.checkCompleteness('ACK', rawContent);
      expect(result.complete).toBe(false);
      expect(result.reason).toContain('Trailer mismatch');
    });

    it('reports incomplete when there is no trailer record at all', () => {
      const line1 = ackNackLine({ paymentReferenceNumber: 'REF-1', status: 'ACCEPTED' });
      const result = parser.checkCompleteness('ACK', line1);
      expect(result.complete).toBe(false);
      expect(result.reason).toContain('No 03 trailer record found');
    });

    it('accepts the FCUBS ACK trailer layout (rejected / accepted / original totals)', () => {
      const ok = ackNackLine({ paymentReferenceNumber: 'REF-1', status: 'ACCEPTED' });
      const bad = ackNackLine({ paymentReferenceNumber: 'REF-2', status: 'REJECTED', reasonText: 'NO MATCH ON NOMINATED ACCOUNT' });
      // rejected 1/0, accepted 1/0, original 2/0 (fixture amounts are zero), status ACCEPTED
      const ackTrailer = '03' + '00000001' + '0'.repeat(18) + '00000001' + '0'.repeat(18) + '00000002' + '0'.repeat(18) + 'ACCEPTED';
      const result = parser.checkCompleteness('ACK', ['01header', ok, bad, ackTrailer.padEnd(400, ' ')].join('\r\n'));
      expect(result.complete).toBe(true);
      expect(result.expectedCount).toBe(2);
    });

    it('treats a header+trailer-only NACK as a complete file-level rejection', () => {
      const header = '01NEDLES0002NEDLES000220241021000004010000001454115882000000145411586603';
      const nackTrailer = '03000000050000000000000003100000000000000000000000000000000000000000000000000000REJECTEDCLIENT PROFILE DOES NOT EXIST';
      const raw = [header, nackTrailer, '04' + '0'.repeat(256)].join('\r\n');
      expect(parser.checkCompleteness('NACK', raw).complete).toBe(true);
      const [record] = parser.parse('NACK', raw);
      expect(record).toMatchObject({
        fileLevel: true,
        fileSequenceNumber: 'NEDLES000220241021000004',
        status: 'REJECTED',
        reasonText: 'CLIENT PROFILE DOES NOT EXIST',
      });
    });

    it('always reports complete for delimited files (no trailer concept)', () => {
      const csv = 'paymentReference,status\nREF-1,ACCEPTED\n';
      expect(parser.checkCompleteness('ACK', csv)).toEqual({ complete: true });
    });
  });
});
