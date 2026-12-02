import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BREAK_GLASS_REVIEW_HOURS, MIN_SUPER_ADMINS } from '../approvals/four-eyes';

const STALE_PAYMENT_MINUTES = 30;
const CPS_ACK_OVERDUE_HOURS = 48;

const ageSeconds = (d: Date | null | undefined) => (d ? Math.round((Date.now() - d.getTime()) / 1000) : null);

/** What an operator should look at, in one call. Counts only — details live on the existing admin screens. */
@Injectable()
export class OpsSummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async summary() {
    const now = Date.now();
    const staleBefore = new Date(now - STALE_PAYMENT_MINUTES * 60_000);
    const dayAgo = new Date(now - 24 * 3600_000);
    const ackOverdueBefore = new Date(now - CPS_ACK_OVERDUE_HOURS * 3600_000);
    const unresolved = { status: { in: ['PENDING' as const, 'PROCESSING' as const] }, executions: { some: {} } };

    const [
      unresolvedCount,
      staleCount,
      oldestUnresolved,
      outboxBacklog,
      oldestOutbox,
      deadLetters,
      webhookPending,
      webhookFailed24h,
      cpsInboundUnprocessed,
      cpsParseFailures,
      cpsAwaitingAck,
      approvalsPending,
      breakGlassUnacknowledged,
      breakGlassOverdue,
      breakGlassLast30d,
      activeSuperAdmins,
    ] = await Promise.all([
      this.prisma.paymentInstruction.count({ where: unresolved }),
      this.prisma.paymentInstruction.count({ where: { ...unresolved, createdAt: { lt: staleBefore } } }),
      this.prisma.paymentInstruction.findFirst({
        where: unresolved,
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true },
      }),
      this.prisma.domainEventOutbox.count({ where: { publishedAt: null } }),
      this.prisma.domainEventOutbox.findFirst({
        where: { publishedAt: null },
        orderBy: { createdAt: 'asc' },
        select: { createdAt: true },
      }),
      this.prisma.domainEventFailure.count({ where: { deadAt: { not: null }, replayedAt: null } }),
      this.prisma.webhookEvent.count({ where: { status: 'PENDING' } }),
      this.prisma.webhookEvent.count({ where: { status: 'FAILED', updatedAt: { gte: dayAgo } } }),
      this.prisma.cpsFileLog.count({ where: { direction: 'INBOUND', processedFlag: false } }),
      this.prisma.cpsFileLog.count({
        where: { parseStatus: { in: ['FAILED', 'QUARANTINED'] }, createdAt: { gte: dayAgo } },
      }),
      this.prisma.cpsBatch.count({ where: { status: 'SENT', updatedAt: { lt: ackOverdueBefore } } }),
      this.prisma.approvalRequest.count({ where: { status: 'PENDING', expiresAt: { gt: new Date(now) } } }),
      this.prisma.approvalRequest.count({ where: { breakGlass: true, acknowledgedAt: null } }),
      this.prisma.approvalRequest.count({
        where: { breakGlass: true, acknowledgedAt: null, resolvedAt: { lt: new Date(now - BREAK_GLASS_REVIEW_HOURS * 3600_000) } },
      }),
      this.prisma.approvalRequest.count({ where: { breakGlass: true, resolvedAt: { gte: new Date(now - 30 * 86400_000) } } }),
      this.prisma.systemUser.count({ where: { isSuperAdmin: true, isActive: true, passwordHash: { not: null } } }),
    ]);

    const payments = {
      unresolved: unresolvedCount,
      staleOver30m: staleCount,
      oldestUnresolvedAgeSeconds: ageSeconds(oldestUnresolved?.createdAt),
    };
    const events = { outboxBacklog, oldestUnpublishedAgeSeconds: ageSeconds(oldestOutbox?.createdAt), deadLetters };
    const webhooks = { pendingDeliveries: webhookPending, failedLast24h: webhookFailed24h };
    const cps = {
      inboundFilesUnprocessed: cpsInboundUnprocessed,
      parseFailuresLast24h: cpsParseFailures,
      batchesAwaitingAckOver48h: cpsAwaitingAck,
    };

    // Each entry names something that needs a person, so the screen can lead with it.
    const approvals = {
      pending: approvalsPending,
      breakGlassUnacknowledged,
      breakGlassOverdue,
      breakGlassLast30d,
      activeSuperAdmins,
      minimumSuperAdmins: MIN_SUPER_ADMINS,
    };
    const attention = [
      breakGlassOverdue &&
        `ESCALATE: ${breakGlassOverdue} break-glass action(s) not reviewed within ${BREAK_GLASS_REVIEW_HOURS}h`,
      activeSuperAdmins < MIN_SUPER_ADMINS &&
        `Only ${activeSuperAdmins} active super admin(s) can sign in — approvals need at least ${MIN_SUPER_ADMINS} different people`,
      breakGlassUnacknowledged > breakGlassOverdue &&
        `${breakGlassUnacknowledged - breakGlassOverdue} break-glass action(s) taken without a second approver — another administrator must review them within ${BREAK_GLASS_REVIEW_HOURS}h`,
      staleCount && `${staleCount} payment(s) unresolved for over ${STALE_PAYMENT_MINUTES} minutes — reconcile them`,
      deadLetters && `${deadLetters} event(s) in the dead-letter store`,
      (events.oldestUnpublishedAgeSeconds ?? 0) > 300 &&
        'Events have been waiting in the outbox for over 5 minutes — check Redis',
      webhookFailed24h && `${webhookFailed24h} merchant webhook(s) failed permanently in the last 24h`,
      cpsParseFailures && `${cpsParseFailures} CPS file(s) failed to parse in the last 24h`,
      cpsAwaitingAck && `${cpsAwaitingAck} CPS batch(es) sent over ${CPS_ACK_OVERDUE_HOURS}h ago with no bank response`,
      approvalsPending && `${approvalsPending} request(s) waiting for a second approver`,
    ].filter((x): x is string => typeof x === 'string');

    return { generatedAt: new Date(now).toISOString(), attention, payments, events, webhooks, cps, approvals };
  }
}
