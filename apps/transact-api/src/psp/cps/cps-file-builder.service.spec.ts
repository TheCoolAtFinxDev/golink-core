import { CpsFileBuilderService } from './cps-file-builder.service';
import type { CpsConfig, CpsItemInput } from './cps.types';

const config: CpsConfig = {
  clientProfileNumber: '10',
  nominatedAccountNumber: '10',
  chargesAccountNumber: '10',
  fileNamePrefix: 'PNGG00.CDPACK',
  clientIndicator: 'IC',
};

function item(overrides: Partial<CpsItemInput> = {}): CpsItemInput {
  return {
    transactionType: '9999',
    destinationBranchCode: '280164',
    destinationAccount: '0006286242954700',
    amount: '880.00',
    actionDate: '20260224',
    reference: 'PAYROLL MAR 26',
    destinationAccountName: 'mokoena t',
    serviceType: '01',
    internalReference: 'PAYROLL-EMP-0001',
    ...overrides,
  };
}

describe('CpsFileBuilderService', () => {
  const builder = new CpsFileBuilderService();

  it('produces a filename matching the Nedbank CPS convention', () => {
    const built = builder.build(config, 38, [item()]);
    expect(built.fileName).toBe('PNGG00.CDPACK.ICI038.D0.SQ320');
  });

  it('produces exactly 400-char header/item/trailer records', () => {
    const built = builder.build(config, 1, [item()]);
    const records = built.content.split('\r\n').filter(Boolean);
    expect(records).toHaveLength(3); // header, item, trailer
    records.forEach((r) => expect(r).toHaveLength(400));
  });

  it('builds a header record with client profile number, file sequence, and accounts', () => {
    const built = builder.build(config, 1, [item({ actionDate: '20260224' })]);
    const header = built.content.split('\r\n')[0];
    const expectedCpsFileSeqNo = '0000000010' + '20260224' + '000001'; // profile(10) + actionDate(8) + seq(6)

    expect(header.slice(0, 2)).toBe('01');
    expect(header.slice(2, 12)).toBe('0000000010'); // clientProfileNumber padded to 10
    expect(expectedCpsFileSeqNo).toHaveLength(24);
    expect(header.slice(12, 36)).toBe(expectedCpsFileSeqNo);
    expect(header.slice(36, 38)).toBe('01');
    expect(header.slice(38, 54)).toBe('0000000000000010'); // nominated account, 16 digits
    expect(header.slice(54, 70)).toBe('0000000000000010'); // charges account, 16 digits
  });

  it('builds an item record with the 34-digit payment reference and correct field offsets', () => {
    const built = builder.build(config, 1, [item({ amount: '12500.55' })]);
    const line = built.content.split('\r\n')[1];

    expect(line.slice(0, 2)).toBe('02');
    const paymentRef = line.slice(18, 52);
    expect(paymentRef).toHaveLength(34);
    expect(paymentRef).toBe(built.transactionRefs[0].cpsPaymentRef.padStart(34, '0'));
    expect(line.slice(52, 58)).toBe('280164'); // destination branch code
    expect(line.slice(58, 74)).toBe('0006286242954700'); // destination account
    expect(line.slice(74, 86)).toBe('000001250055'); // amount in cents, zero-padded
    expect(line.slice(86, 94)).toBe('20260224'); // action date
    expect(line.slice(94, 124).trim()).toBe('PAYROLL MAR 26'); // reference
    expect(line.slice(124, 154).trim()).toBe('MOKOENA T'); // uppercased name
    expect(line.slice(154, 158)).toBe('9999'); // transaction type
    expect(line.slice(158, 160)).toBe('01'); // default clientType (Nedbank generator uses 01)
    expect(line.slice(176, 178)).toBe('01'); // service type
  });

  it('defaults clientType to 01 and serviceType to 01 when omitted', () => {
    const built = builder.build(config, 1, [item({ clientType: undefined, serviceType: undefined as unknown as string })]);
    const line = built.content.split('\r\n')[1];
    expect(line.slice(158, 160)).toBe('01');
    expect(line.slice(176, 178)).toBe('01');
  });

  it('builds one multi-item file with sequential payment references and a balanced trailer', () => {
    const items = [
      item({ transactionType: '0000', amount: '2500.00', internalReference: 'a' }),
      item({ transactionType: '0000', amount: '3560.00', internalReference: 'b' }),
      item({ transactionType: '9999', amount: '1500.00', internalReference: 'c' }),
    ];
    const built = builder.build(config, 7, items);
    const lines = built.content.split('\r\n').filter(Boolean);
    expect(lines).toHaveLength(5);
    expect(lines.every((l) => l.length === 400)).toBe(true);
    const fileSeq = lines[0].slice(12, 36);
    expect(fileSeq.slice(-6)).toBe('000007'); // header seq must equal filename seq
    expect(built.fileName).toMatch(/I007\.D0\.SQ320$/);
    expect(built.transactionRefs.map((r) => r.cpsPaymentRef)).toEqual([
      `${fileSeq}0000000001`, `${fileSeq}0000000002`, `${fileSeq}0000000003`,
    ]);
    expect(lines[4].slice(2, 10)).toBe('00000003');
    expect(lines[4].slice(10, 28)).toBe('000000000000756000'); // ABS total in cents
  });

  it('rejects empty files, mixed action dates and out-of-range sequences', () => {
    expect(() => builder.build(config, 1, [])).toThrow(/at least one item/);
    expect(() => builder.build(config, 1, [item(), item({ actionDate: '20260225' })])).toThrow(/share one action date/);
    expect(() => builder.build(config, 1000, [item()])).toThrow(/1–999/);
  });

  it('writes 0000 for a collection (debit) transaction type', () => {
    const built = builder.build(config, 1, [item({ transactionType: '0000' })]);
    const line = built.content.split('\r\n')[1];
    expect(line.slice(154, 158)).toBe('0000');
  });

  it('builds a trailer record with transaction count and total amount in cents', () => {
    const items = [item({ amount: '100.00' }), item({ amount: '250.50', internalReference: 'PAYROLL-EMP-0002' })];
    const built = builder.build(config, 1, items);
    const records = built.content.split('\r\n').filter(Boolean);
    const trailer = records[records.length - 1];
    const expectedTotalCents = '35050'.padStart(18, '0'); // (100.00 + 250.50) * 100

    expect(trailer.slice(0, 2)).toBe('03');
    expect(trailer.slice(2, 10)).toBe('00000002'); // 2 transactions
    expect(expectedTotalCents).toHaveLength(18);
    expect(trailer.slice(10, 28)).toBe(expectedTotalCents);
  });

  it('assigns sequential 34-digit payment references per item in file order', () => {
    const items = [
      item({ internalReference: 'A' }),
      item({ internalReference: 'B' }),
      item({ internalReference: 'C' }),
    ];
    const built = builder.build(config, 7, items);
    expect(built.transactionRefs.map((r) => r.cpsPaymentRef.slice(-10))).toEqual([
      '0000000001',
      '0000000002',
      '0000000003',
    ]);
    expect(built.transactionRefs.map((r) => r.internalReference)).toEqual(['A', 'B', 'C']);
  });
});
