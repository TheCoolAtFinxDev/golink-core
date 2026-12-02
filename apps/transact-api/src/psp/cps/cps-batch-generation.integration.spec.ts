import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { PrismaClient } from '../../../generated/prisma';
import type { PrismaService } from '../../prisma/prisma.service';
import { businessDate } from '../../common/time.util';
import { CpsPaymentProvider } from './cps.provider';
import { CpsBatchGenerationService } from './cps-batch-generation.service';
import { CpsFileBuilderService } from './cps-file-builder.service';
import { CpsFileParserService } from './cps-file-parser.service';
import { CpsInboundProcessingService } from './cps-inbound-processing.service';

// Disposable database only, e.g.
//   docker run --rm -p 127.0.0.1:55440:5432 -e POSTGRES_USER=test -e POSTGRES_PASSWORD=test -e POSTGRES_DB=golink_cps_test postgres:16
//   DATABASE_URL=… npx prisma migrate deploy
const databaseUrl = process.env['CPS_TEST_DATABASE_URL'];
if (databaseUrl) {
  const url = new URL(databaseUrl);
  if (!['localhost', '127.0.0.1'].includes(url.hostname) || url.port !== '55440' || url.pathname !== '/golink_cps_test') {
    throw new Error('Use disposable localhost:55440/golink_cps_test only');
  }
}

const CONFIG = {
  clientProfileNumber: 'NEDLES0012',
  nominatedAccountNumber: '11990002446',
  chargesAccountNumber: '11990002446',
  fileNamePrefix: 'PNGG00.CDPACK',
  clientIndicator: 'OL',
};

// Nedbank's QA test customers (CPS File Generator v4, branch 390161).
const CUSTOMERS = [
  { name: 'DX Horizon', accountNumber: '11990031926', amountMinor: 25000000, ref: 'Testing' },
  { name: 'Malulu Pty', accountNumber: '21000031927', amountMinor: 35600000, ref: 'Money' },
  { name: 'MR MICHAEL WILLIAM MONTSI', accountNumber: '12990640198', amountMinor: 15000000, ref: 'Salary' },
];

(databaseUrl ? describe : describe.skip)('CPS queue → file generation → ACK (PostgreSQL)', () => {
  let db: PrismaClient;
  let archiveDir: string;
  const remoteOutbound = new Set<string>();
  const sftp = {
    listOutboundFiles: jest.fn(async () => [...remoteOutbound]),
    sendOutboundFile: jest.fn(async (name: string) => {
      if (remoteOutbound.has(name)) throw new Error(`exists: ${name}`);
      remoteOutbound.add(name);
      return { delivered: true, remotePath: `/outbound/${name}` };
    }),
  };
  const publisher = { recordPaymentOutcome: jest.fn() };
  const webhooks = { dispatch: jest.fn() };
  const builder = new CpsFileBuilderService();
  const provider = () => new CpsPaymentProvider(db as unknown as PrismaService);
  const generation = () => new CpsBatchGenerationService(db as unknown as PrismaService, builder, sftp as never);
  const inbound = () => new CpsInboundProcessingService(db as unknown as PrismaService, new CpsFileParserService(), sftp as never, publisher as never, webhooks as never);
  const today = businessDate();
  const tomorrow = businessDate(new Date(Date.now() + 24 * 60 * 60 * 1000));

  async function queuePayment(i: number, customer = CUSTOMERS[i % CUSTOMERS.length], scheduledDate?: string) {
    const instruction = await db.paymentInstruction.create({
      data: {
        merchantId: 'batlokoa', apiClientId: 'client', direction: 'DEBIT', rail: 'EFT', sourceSystem: 'GOLINK_COLLECT',
        idempotencyKey: `key-${i}-${Math.random()}`, sourceReference: customer.ref,
        payer: { name: customer.name, bankCode: '390161', accountNumber: customer.accountNumber }, payee: {},
        amount: customer.amountMinor / 100, currency: 'LSL', status: 'PROCESSING',
      },
    });
    const config = await db.merchantPspConfig.findFirstOrThrow({ where: { merchantId: 'batlokoa', rail: 'EFT' } });
    const result = await provider().execute({
      paymentId: instruction.id, merchantId: 'batlokoa', direction: 'DEBIT', transactionType: 'EFT_BATCH',
      amountMinor: customer.amountMinor, currency: 'LSL', payer: instruction.payer as Record<string, unknown>, payee: {},
      merchantReference: customer.ref, pspConfig: CONFIG, scheduledDate,
    });
    await db.paymentExecution.create({
      data: {
        paymentInstructionId: instruction.id, attempt: 1, pspRail: 'EFT', pspMerchantConfigId: config.id,
        requestPayload: {}, status: 'PENDING', cpsTransactionId: result.cpsTransactionId,
      },
    });
    return { instruction, result };
  }

  beforeAll(async () => {
    db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
    await db.$connect();
    archiveDir = await fs.mkdtemp(path.join(os.tmpdir(), 'cps-archive-test-'));
    process.env['CPS_LOCAL_ARCHIVE_DIR'] = archiveDir;
  });
  afterAll(async () => {
    await db.$disconnect();
    await fs.rm(archiveDir, { recursive: true, force: true });
  });
  beforeEach(async () => {
    await db.$executeRawUnsafe('TRUNCATE "CpsFileSequence", "CpsFileLog", "CpsBatch", "CpsTransaction", "Merchant" CASCADE');
    await db.merchant.create({ data: { id: 'batlokoa', name: 'Batlokoa Financial Services', slug: 'batlokoa' } });
    await db.apiClient.create({ data: { id: 'client', merchantId: 'batlokoa', name: 'Test', keyHash: 'h', keyPrefix: 'p', sourceSystem: 'GOLINK_COLLECT' } });
    await db.merchantPspConfig.create({ data: { merchantId: 'batlokoa', rail: 'EFT', config: CONFIG } });
    remoteOutbound.clear();
    sftp.sendOutboundFile.mockClear();
    publisher.recordPaymentOutcome.mockClear();
    webhooks.dispatch.mockClear();
  });

  it('queues items without building a file', async () => {
    const { result } = await queuePayment(0);
    expect(result.status).toBe('PENDING');
    const tx = await db.cpsTransaction.findUniqueOrThrow({ where: { id: result.cpsTransactionId } });
    expect(tx).toMatchObject({ status: 'QUEUED', batchId: null, paymentReferenceNumber: null, clientType: '01', destinationAccountName: 'DX HORIZON' });
    expect(await db.cpsBatch.count()).toBe(0);
  });

  it('generates ONE file for all due items, skipping names already on SPEG, and uploads it', async () => {
    remoteOutbound.add('PNGG00.CDPACK.OLI001.D0.SQ320'); // left over from an earlier day
    for (let i = 0; i < 3; i++) await queuePayment(i);
    await queuePayment(3, CUSTOMERS[0], tomorrow); // not due yet

    const result = await generation().generate({ merchantId: 'batlokoa', triggeredBy: 'test' });

    expect(result).toMatchObject({ fileName: 'PNGG00.CDPACK.OLI002.D0.SQ320', totalTransactions: 3, totalAmount: '756000.00', uploaded: true, status: 'SENT' });
    const content = (await generation().getFile(result.batchId)).content;
    const lines = content.split('\r\n').filter(Boolean);
    expect(lines).toHaveLength(5);
    expect(lines[0].slice(12, 36)).toBe(`NEDLES0012${today}000002`);
    expect(lines.slice(1, 4).every((l) => l.slice(86, 94) === today && l.slice(158, 160) === '01')).toBe(true);
    expect(lines[4].slice(2, 28)).toBe('00000003' + '75600000'.padStart(18, '0'));

    const items = await db.cpsTransaction.findMany({ where: { batchId: result.batchId } });
    expect(items.map((t) => t.status)).toEqual(['SENT', 'SENT', 'SENT']);
    const executions = await db.paymentExecution.findMany({ where: { cpsTransactionId: { in: items.map((t) => t.id) } } });
    expect(executions.every((e) => e.pspReference?.startsWith(`NEDLES0012${today}000002`))).toBe(true);
    expect(await db.cpsTransaction.count({ where: { status: 'QUEUED' } })).toBe(1); // tomorrow's item stays queued
  });

  it('refuses to upload a file whose action date is not today, but can generate it for review', async () => {
    await queuePayment(0, CUSTOMERS[0], tomorrow);
    await expect(generation().generate({ merchantId: 'batlokoa', actionDate: tomorrow })).rejects.toThrow(/action date is today/);
    const review = await generation().generate({ merchantId: 'batlokoa', actionDate: tomorrow, upload: false });
    expect(review).toMatchObject({ uploaded: false, status: 'FILE_GENERATED', actionDate: tomorrow, fileName: 'PNGG00.CDPACK.OLI001.D0.SQ320' });
    await expect(generation().submit(review.batchId)).rejects.toThrow(/not today/);
    expect(sftp.sendOutboundFile).not.toHaveBeenCalled();
  });

  it('discard re-queues items; the regenerated file takes the next sequence', async () => {
    for (let i = 0; i < 2; i++) await queuePayment(i);
    const first = await generation().generate({ merchantId: 'batlokoa', upload: false });
    await generation().discard(first.batchId, 'dates clash');
    expect(await db.cpsTransaction.count({ where: { status: 'QUEUED', batchId: null, paymentReferenceNumber: null } })).toBe(2);
    const second = await generation().generate({ merchantId: 'batlokoa' });
    expect(second.fileName).toBe('PNGG00.CDPACK.OLI002.D0.SQ320');
    expect(second.totalTransactions).toBe(2);
    await expect(generation().discard(second.batchId)).rejects.toThrow(/never uploaded/);
  });

  it('refuses a file that would pay the same beneficiary twice — same file or a recently sent one', async () => {
    await queuePayment(0);
    await queuePayment(1);
    const first = await generation().generate({ merchantId: 'batlokoa' });
    expect(first.status).toBe('SENT');

    // The same payout submitted again as a new instruction (different idempotency key).
    const again = await queuePayment(0);
    await expect(generation().generate({ merchantId: 'batlokoa' })).rejects.toMatchObject({
      response: { duplicates: [{ cpsTransactionId: again.result.cpsTransactionId, inBatch: first.fileName }] },
    });
    expect(await db.cpsBatch.count()).toBe(1); // nothing generated, sequence not consumed
    expect(sftp.sendOutboundFile).toHaveBeenCalledTimes(1);

    // Two identical items queued together are caught within the file too.
    await queuePayment(2);
    await queuePayment(2);
    await expect(generation().generate({ merchantId: 'batlokoa' })).rejects.toThrow(/duplicate/);
  });

  it('treats case, spacing and zero-padding differences as the same payment', async () => {
    await queuePayment(0);
    await generation().generate({ merchantId: 'batlokoa' });
    await queuePayment(9, { ...CUSTOMERS[0], ref: '  TESTING ', accountNumber: '0' + CUSTOMERS[0].accountNumber });
    await expect(generation().generate({ merchantId: 'batlokoa' })).rejects.toThrow(/duplicate/);
  });

  it('allows a flagged duplicate when an administrator overrides it', async () => {
    await queuePayment(0);
    await generation().generate({ merchantId: 'batlokoa' });
    await queuePayment(0);
    const second = await generation().generate({ merchantId: 'batlokoa', allowDuplicates: true });
    expect(second).toMatchObject({ totalTransactions: 1, status: 'SENT' });
  });

  it('does not treat a rejected earlier item as a duplicate', async () => {
    const a = await queuePayment(0);
    const gen = await generation().generate({ merchantId: 'batlokoa' });
    await db.cpsTransaction.update({ where: { id: a.result.cpsTransactionId }, data: { status: 'REJECTED' } });
    await queuePayment(0);
    await expect(generation().generate({ merchantId: 'batlokoa' })).resolves.toMatchObject({ totalTransactions: 1 });
    expect(gen.fileName).toBeDefined();
  });

  it('applies a Nedbank ACK: accepted collection stays in flight, rejected one fails the payment', async () => {
    const a = await queuePayment(0);
    const b = await queuePayment(1);
    const gen = await generation().generate({ merchantId: 'batlokoa' });
    const lines = (await generation().getFile(gen.batchId)).content.split('\r\n').filter(Boolean);
    const echo = (line: string, status: string, reason = '') => line.slice(0, 212) + status.padEnd(8) + reason.padEnd(98);
    const ackTrailer = '03' + '00000001' + '35600000'.padStart(18, '0') + '00000001' + '25000000'.padStart(18, '0') + '00000002' + '60600000'.padStart(18, '0') + 'ACCEPTED';
    const ack = [lines[0], echo(lines[1], 'ACCEPTED'), echo(lines[2], 'REJECTED', 'NO MATCH ON NOMINATED ACCOUNT'), ackTrailer].join('\r\n');

    const res = await inbound().processFile('ACK', gen.fileName.replace('OLI', 'OLA') + '.20261109.101500', Buffer.from(ack));

    expect(res).toMatchObject({ processed: true, matchedTransactions: 2 });
    const [ta, tb] = await Promise.all([a, b].map((p) => db.cpsTransaction.findUniqueOrThrow({ where: { id: p.result.cpsTransactionId } })));
    expect(ta.status).toBe('ACCEPTED');
    expect(tb).toMatchObject({ status: 'REJECTED', rejectionReason: 'NO MATCH ON NOMINATED ACCOUNT' });
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: a.instruction.id } })).status).toBe('PROCESSING'); // collection: waits for statement/unpaid
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: b.instruction.id } })).status).toBe('FAILED');
    expect((await db.cpsBatch.findUniqueOrThrow({ where: { id: gen.batchId } })).status).toBe('PARTIALLY_ACCEPTED');
  });

  it('applies a file-level NACK to the whole batch', async () => {
    const a = await queuePayment(0);
    const gen = await generation().generate({ merchantId: 'batlokoa' });
    const header = (await generation().getFile(gen.batchId)).content.split('\r\n')[0];
    const trailer = '03' + '00000001' + '25000000'.padStart(18, '0') + '0'.repeat(52) + 'REJECTED' + 'CLIENT PROFILE DOES NOT EXIST';
    const res = await inbound().processFile('NACK', gen.fileName.replace('OLI', 'OLN'), Buffer.from([header, trailer, '04' + '0'.repeat(256)].join('\r\n')));

    expect(res).toMatchObject({ processed: true, matchedTransactions: 1 });
    expect((await db.cpsBatch.findUniqueOrThrow({ where: { id: gen.batchId } })).status).toBe('REJECTED');
    expect((await db.paymentInstruction.findUniqueOrThrow({ where: { id: a.instruction.id } })).status).toBe('FAILED');
  });
});
