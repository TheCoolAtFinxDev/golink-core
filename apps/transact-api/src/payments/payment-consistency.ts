import { ConflictException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma';
import type { PaymentInstruction, PaymentSplit, SourceSystem } from '../../generated/prisma';
import type { CreatePaymentDto } from './dto/create-payment.dto';
import type { PaymentExecutionResult } from '../psp/payment-provider.interface';
import { PrismaService } from '../prisma/prisma.service';

function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.entries(value).filter(([, v]) => v !== undefined).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`;
  return JSON.stringify(value ?? null);
}

// Compare persisted business intent. Raw card/OTP authentication data is never
// retained or hashed here. Replaying a key never changes its payment instrument.
export function assertSamePayment(existing: PaymentInstruction & { splits: PaymentSplit[] }, dto: CreatePaymentDto, sourceSystem: string) {
  const expected = {
    direction: dto.direction, rail: dto.rail, amountMinor: dto.amountMinor, currency: dto.currency,
    sourceSystem, sourceReference: dto.sourceReference ?? null, description: dto.description ?? null,
    payer: dto.payer, payee: dto.direction === 'DEBIT' ? null : dto.payee ?? {}, metadata: dto.metadata ?? null,
    storedPaymentMethodId: dto.storedPaymentMethodId ?? null, subscriptionId: dto.subscriptionId ?? null,
    splits: (dto.splits ?? []).map(s => ({ merchantId: s.merchantId, amountMinor: s.amountMinor, description: s.description ?? null })).map(canonical).sort(),
  };
  const actual = {
    direction: existing.direction, rail: existing.rail, amountMinor: Math.round(Number(existing.amount) * 100), currency: existing.currency.trim(),
    sourceSystem: existing.sourceSystem, sourceReference: existing.sourceReference, description: existing.description,
    payer: existing.payer, payee: existing.direction === 'DEBIT' ? null : existing.payee, metadata: existing.metadata,
    storedPaymentMethodId: existing.storedPaymentMethodId, subscriptionId: existing.subscriptionId,
    splits: existing.splits.map(s => ({ merchantId: s.merchantId, amountMinor: s.amountMinor, description: s.description })).map(canonical).sort(),
  };
  if (canonical(expected) !== canonical(actual)) throw new ConflictException('Idempotency key is already bound to a different payment request');
}

export async function settlePaymentSplits(tx: Prisma.TransactionClient, paymentInstructionId: string) {
  const instruction = await tx.paymentInstruction.findUnique({ where: { id: paymentInstructionId }, include: { splits: { where: { status: 'PENDING' } } } });
  if (!instruction || instruction.status !== 'SUCCEEDED') return;
  for (const split of instruction.splits) {
    const merchant = await tx.merchant.findUnique({ where: { id: split.merchantId }, select: { name: true } });
    const credit = await tx.paymentInstruction.upsert({
      where: { idempotencyKey: `split:${split.id}:credit` }, update: {},
      create: {
        merchantId: split.merchantId, apiClientId: instruction.apiClientId, direction: 'CREDIT', rail: instruction.rail,
        sourceSystem: 'OTHER' as SourceSystem, sourceReference: `split:${split.id}`, idempotencyKey: `split:${split.id}:credit`,
        payer: instruction.payer as Prisma.InputJsonValue, payee: { name: merchant?.name ?? 'Merchant' }, amount: split.amountMinor / 100,
        currency: instruction.currency, description: split.description ?? instruction.description,
        metadata: { splitId: split.id, sourcePaymentId: paymentInstructionId }, status: 'PENDING',
      },
    });
    await tx.paymentSplit.update({ where: { id: split.id }, data: { status: 'SETTLED', creditInstructionId: credit.id } });
  }
}

// All submit/OTP/callback/poller completion paths serialize on the instruction.
// First terminal result wins; stale attempts and pending responses cannot undo it.
export async function applyPaymentResult(db: PrismaService, paymentId: string, executionId: string, result: PaymentExecutionResult) {
  return db.$transaction(async tx => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${`payment-result:${paymentId}`}, 0))`;
    const instruction = await tx.paymentInstruction.findUniqueOrThrow({ where: { id: paymentId }, include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } } });
    if (!['PENDING', 'PROCESSING'].includes(instruction.status) || instruction.executions[0]?.id !== executionId) return { instruction, changed: false };
    const status = result.status === 'SUCCESS' ? 'SUCCEEDED' : result.status === 'FAILED' ? 'FAILED' : 'PROCESSING';
    await tx.paymentExecution.update({ where: { id: executionId }, data: {
      status: result.status, pspReference: result.pspReference ?? instruction.executions[0].pspReference,
      responsePayload: (result.rawResponse ?? {}) as Prisma.InputJsonValue,
      completedAt: result.status === 'PENDING' ? null : new Date(),
      ...(result.cpsTransactionId ? { cpsTransactionId: result.cpsTransactionId } : {}),
    } });
    const updated = await tx.paymentInstruction.update({ where: { id: paymentId }, data: {
      status, eventPspReference: result.pspReference ?? instruction.executions[0].pspReference,
      eventFailureReason: result.failureReason,
    }, include: { splits: true } });
    if (status === 'SUCCEEDED') await settlePaymentSplits(tx, paymentId);
    return { instruction: updated, changed: true };
  });
}
