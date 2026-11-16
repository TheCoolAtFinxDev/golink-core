import type { PaymentStatus, SubscriptionInterval, SubscriptionStatus } from '../../generated/prisma';

// A cycle whose instruction is still PENDING this long after creation is not
// being worked on by another run: the provider call was interrupted or never
// made. It is left for payment reconciliation and the schedule moves on.
export const UNRESOLVED_CYCLE_GRACE_MS = 10 * 60 * 1000;
const FAILURE_RETRY_DELAY_MS = 24 * 60 * 60 * 1000;

export function advanceDate(from: Date, interval: SubscriptionInterval): Date {
  const d = new Date(from);
  if (interval === 'DAILY') d.setDate(d.getDate() + 1);
  else if (interval === 'WEEKLY') d.setDate(d.getDate() + 7);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

interface CycleSubscription {
  nextRunAt: Date;
  interval: SubscriptionInterval;
  attempt: number;
  maxAttempts: number;
}

export type ScheduleUpdate = { nextRunAt: Date; attempt?: number; status?: SubscriptionStatus };

/**
 * How a subscription's schedule moves once a cycle's instruction reaches
 * `status`. Returns null while the cycle may still be in progress elsewhere.
 * Used both right after executing a cycle and when a later run finds the
 * cycle already fired (e.g. the process stopped before advancing it).
 */
export function scheduleAfterCycle(
  sub: CycleSubscription,
  status: PaymentStatus,
  instructionCreatedAt: Date,
  now = new Date(),
): ScheduleUpdate | null {
  switch (status) {
    case 'SUCCEEDED':
      return { nextRunAt: advanceDate(sub.nextRunAt, sub.interval), attempt: 0 };
    case 'PROCESSING':
      // Async rails (mobile money) and uncertain outcomes: advance; the payment
      // completes or is reconciled on its own, never re-charged here.
      return { nextRunAt: advanceDate(sub.nextRunAt, sub.interval) };
    case 'FAILED':
    case 'CANCELLED': {
      const attempt = sub.attempt + 1;
      const exhausted = attempt >= sub.maxAttempts;
      return {
        attempt,
        status: exhausted ? 'EXHAUSTED' : 'ACTIVE',
        // On failure, retry next day (not next interval)
        nextRunAt: exhausted ? sub.nextRunAt : new Date(now.getTime() + FAILURE_RETRY_DELAY_MS),
      };
    }
    case 'PENDING':
      return now.getTime() - instructionCreatedAt.getTime() >= UNRESOLVED_CYCLE_GRACE_MS
        ? { nextRunAt: advanceDate(sub.nextRunAt, sub.interval) }
        : null;
  }
}
