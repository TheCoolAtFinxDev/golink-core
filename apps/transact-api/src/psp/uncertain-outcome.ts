import type { PaymentExecutionResult } from './payment-provider.interface';

// A missing/HTTP-error response to a financial request does not prove rejection.
// Keep the attempt unresolved. Never retain error objects containing credentials.
export function uncertainOutcome(pspReference: string | null = null): PaymentExecutionResult {
  return { status: 'PENDING', pspReference, failureReason: 'Provider outcome unknown; reconcile before any new attempt', rawResponse: null };
}
