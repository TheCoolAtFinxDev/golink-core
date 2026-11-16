import { BadRequestException, NotFoundException } from '@nestjs/common';
import { PublicPayController, eftPayer } from './public-pay.controller';

jest.mock('jose', () => ({ createRemoteJWKSet: jest.fn(), jwtVerify: jest.fn() }));

const good = { name: ' Thabo M ', bankCode: '390 161', accountNumber: '1234 5678 90', debitAuthorised: true };

describe('eftPayer', () => {
  it('normalises a complete, authorised payer and records when the debit was authorised', () => {
    const res = eftPayer(good);
    expect(res).toMatchObject({ payer: { name: 'Thabo M', bankCode: '390161', accountNumber: '1234567890' } });
    expect('payer' in res && typeof res.payer['debitAuthorisedAt']).toBe('string');
  });

  it.each([
    [{ ...good, bankCode: '12' }, /branch code/],
    [{ ...good, accountNumber: 'abc' }, /account number/],
    [{ ...good, name: '' }, /holder name/],
    [{ ...good, debitAuthorised: 'yes' }, /authorise the debit/],
    [{ ...good, debitAuthorised: undefined }, /authorise the debit/],
  ])('rejects %j', (payer, message) => {
    const res = eftPayer(payer as never);
    expect('error' in res && res.error).toMatch(message);
  });
});

describe('PublicPayController', () => {
  function setup(
    link = {
      id: 'l1',
      merchantId: 'm1',
      status: 'ACTIVE',
      allowedRails: [],
      amountMinor: 1000,
      currency: 'LSL',
      title: 'T',
      recipientName: 'Shop',
      expiresAt: null,
    },
  ) {
    const prisma = {
      merchant: { findUnique: jest.fn().mockResolvedValue({ id: 'm1', status: 'ACTIVE', kybStatus: 'APPROVED' }) },
      paymentInstruction: { findFirst: jest.fn() },
    };
    const payments = { adminCreate: jest.fn().mockResolvedValue({ id: 'p1', status: 'PENDING' }) };
    const links = { findByShortCode: jest.fn().mockResolvedValue(link), incrementUseCount: jest.fn() };
    const controller = new PublicPayController(links as never, payments as never, prisma as never, {} as never);
    return { prisma, payments, links, controller };
  }

  it('rejects an EFT submission without the account details before creating anything', async () => {
    const { controller, payments } = setup();
    await expect(controller.submit('abc', { rail: 'EFT', payer: { name: 'T' } } as never)).rejects.toThrow(
      BadRequestException,
    );
    expect(payments.adminCreate).not.toHaveBeenCalled();
  });

  it("ignores a payee sent by the payer — it's always the link's merchant", async () => {
    const { controller, payments } = setup();
    await controller.submit('abc', {
      rail: 'MPESA',
      payer: { name: 'T', phone: '266' },
      payee: { name: 'Attacker', accountNumber: '999' },
    } as never);
    expect(payments.adminCreate.mock.calls[0][0].payee).toEqual({ name: 'Shop' });
  });

  it('only reports payments made through that link', async () => {
    const { controller, prisma } = setup();
    prisma.paymentInstruction.findFirst.mockResolvedValue(null);
    await expect(controller.paymentStatus('abc', '0b6f1c8e-7d2a-4c3b-9e1f-2a3b4c5d6e7f')).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.paymentInstruction.findFirst.mock.calls[0][0].where).toEqual({
      id: '0b6f1c8e-7d2a-4c3b-9e1f-2a3b4c5d6e7f',
      merchantId: 'm1',
      metadata: { path: ['paymentLinkId'], equals: 'l1' },
    });
  });

  it('returns status and amount only', async () => {
    const { controller, prisma } = setup();
    prisma.paymentInstruction.findFirst.mockResolvedValue({
      id: 'p1',
      status: 'SUCCEEDED',
      rail: 'MPESA',
      amount: 10,
      currency: 'LSL',
      updatedAt: new Date(),
    });
    await expect(controller.paymentStatus('abc', 'p1')).resolves.toMatchObject({
      status: 'SUCCEEDED',
      amountMinor: 1000,
    });
  });
});
