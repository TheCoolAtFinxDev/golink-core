import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PspRegistryService } from '../psp/psp-registry.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { applyPaymentResult } from './payment-consistency';

// Only status queries are allowed here: never execute, confirm, refund or retry.
export async function reconcilePayment(db: PrismaService, registry: PspRegistryService, webhooks: WebhooksService, id: string) {
  const payment = await db.paymentInstruction.findUnique({ where: { id }, include: { executions: { orderBy: { attempt: 'desc' }, take: 1 } } });
  if (!payment) throw new NotFoundException('Payment not found');
  const result = (reason: string, status = payment.status) => ({ id, status, reason });
  if (!['PENDING', 'PROCESSING'].includes(payment.status)) return result('ALREADY_TERMINAL');
  const execution = payment.executions[0];
  if (!execution?.pspReference) return result('MISSING_PROVIDER_REFERENCE');
  if (execution.pspRail !== payment.rail) return result('RAIL_MISMATCH');
  if (!['MPESA', 'ECOCASH', 'CPAY'].includes(payment.rail)) return result('UNSUPPORTED_RAIL');
  // Refunds use different lookup semantics; do not apply a collection status to them.
  if (payment.sourceReference?.startsWith('refund:')) return result('MANUAL_REVIEW_REQUIRED');
  const config = await db.merchantPspConfig.findUnique({ where: { id: execution.pspMerchantConfigId } });
  if (!config?.isActive) return result('INACTIVE_PROVIDER_CONFIG');
  if (config.merchantId !== payment.merchantId || config.rail !== payment.rail) return result('PROVIDER_CONFIG_MISMATCH');
  const baseUrl = (config.config as Record<string, unknown>)?.['baseUrl'];
  if (baseUrl !== undefined) {
    try { if (typeof baseUrl !== 'string' || new URL(baseUrl).protocol !== 'https:') return result('INSECURE_PROVIDER_URL'); }
    catch { return result('INSECURE_PROVIDER_URL'); }
  }
  let response;
  try {
    response = await registry.get(payment.rail).getStatus({ paymentId: id, merchantId: payment.merchantId, pspReference: execution.pspReference, pspConfig: config.config as Record<string, unknown>, initiatedAt: execution.executedAt });
  } catch { return result('PROVIDER_UNAVAILABLE'); }
  if (!response || !['SUCCESS', 'FAILED'].includes(response.status)) return result('PROVIDER_UNRESOLVED');
  // Query using the saved reference and merchant configuration. Keep that reference
  // stable even when a provider returns a separate transaction identifier.
  const outcome = await applyPaymentResult(db, id, execution.id, { ...response, pspReference: execution.pspReference });
  if (!outcome.changed) return result('UNCHANGED', outcome.instruction.status);
  try { await webhooks.dispatch(id, outcome.instruction.status === 'SUCCEEDED' ? 'payment.succeeded' : 'payment.failed'); }
  catch { return result('RESOLVED_WEBHOOK_RECOVERY_REQUIRED', outcome.instruction.status); }
  return result('RESOLVED', outcome.instruction.status);
}
