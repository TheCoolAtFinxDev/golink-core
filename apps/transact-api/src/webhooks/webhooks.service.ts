import { Prisma } from '../../generated/prisma';
import type { WebhookDeliveryStatus } from '../../generated/prisma';
import { Injectable, Logger, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { createHmac, randomBytes } from 'node:crypto';
import axios from 'axios';
import { PrismaService } from '../prisma/prisma.service';
import { assertDeliverableUrl } from '../common/webhook-url';

export const WEBHOOK_EVENTS = [
  'payment.created',
  'payment.succeeded',
  'payment.failed',
  'payment.cancelled',
  'payment.refunded',
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENTS)[number];

// Retry delays in minutes: attempt 1→2, 2→3, 3→4, 4→5, then give up
export const RETRY_DELAYS_MS = [1, 5, 30, 120].map(m => m * 60 * 1000);
export const MAX_ATTEMPTS = 5;
// While an event is being sent its nextRetryAt is pushed this far ahead, so no
// other worker (immediate send, retry job, second instance) can claim it.
// Comfortably longer than the 10 s request timeout.
const CLAIM_LEASE_SECONDS = 60;

/**
 * `t=<unix seconds>,v1=<hex HMAC-SHA256 of "<t>.<raw body>">`. The timestamp is
 * signed, so receivers can reject replays of old deliveries.
 */
export function signWebhookV2(secret: string, body: string, timestamp = Math.floor(Date.now() / 1000)): string {
  return `t=${timestamp},v1=${createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex')}`;
}

/** Legacy `sha256=<hmac of body>` — kept so existing integrations keep verifying. */
export function signWebhookLegacy(secret: string, body: string): string {
  return `sha256=${createHmac('sha256', secret).update(body).digest('hex')}`;
}

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(private readonly prisma: PrismaService) {}

  // ---------------------------------------------------------------------------
  // Endpoint management
  // ---------------------------------------------------------------------------

  async register(merchantId: string, url: string, events: string[]) {
    // '*' subscribes to every event (dispatch matches it); it was documented but
    // used to be rejected here.
    const unknown = events.filter(e => e !== '*' && !(WEBHOOK_EVENTS as readonly string[]).includes(e));
    if (unknown.length) {
      throw new UnprocessableEntityException(
        `Unknown event type(s): ${unknown.join(', ')}. Valid: *, ${WEBHOOK_EVENTS.join(', ')}`,
      );
    }

    try {
      await assertDeliverableUrl(url);
    } catch (err) {
      throw new UnprocessableEntityException((err as Error).message);
    }

    const secret = `whsec_${randomBytes(24).toString('hex')}`;

    const endpoint = await this.prisma.webhookEndpoint.create({
      data: { merchantId, url, secret, events, isActive: true },
    });

    // Return the secret only at creation time — never again
    return { ...endpoint, secret };
  }

  async list(merchantId: string) {
    const endpoints = await this.prisma.webhookEndpoint.findMany({
      where: { merchantId, isActive: true },
      select: {
        id: true, url: true, events: true, isActive: true, createdAt: true, updatedAt: true,
        // Secret intentionally omitted from list
      },
    });
    return endpoints;
  }

  async deactivate(id: string, merchantId: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id, merchantId },
    });
    if (!endpoint) throw new NotFoundException(`Webhook endpoint ${id} not found`);
    return this.prisma.webhookEndpoint.update({
      where: { id },
      data: { isActive: false },
      select: { id: true, url: true, isActive: true, updatedAt: true },
    });
  }

  // ---------------------------------------------------------------------------
  // Delivery log / redeliver (merchant-scoped)
  // ---------------------------------------------------------------------------

  async listDeliveries(
    merchantId: string,
    endpointId: string,
    opts: { status?: WebhookDeliveryStatus; page?: number; pageSize?: number } = {},
  ) {
    await this.findOwnedEndpoint(merchantId, endpointId);
    return this.pageEvents({ endpointId, status: opts.status }, opts);
  }

  async redeliver(merchantId: string, endpointId: string, eventId: string) {
    await this.findOwnedEndpoint(merchantId, endpointId);
    return this.requeue({ id: eventId, endpointId });
  }

  // ---------------------------------------------------------------------------
  // Support view (staff, cross-merchant)
  // ---------------------------------------------------------------------------

  listEventsForSupport(opts: { merchantId?: string | string[]; status?: WebhookDeliveryStatus; page?: number; pageSize?: number }) {
    return this.pageEvents(
      { status: opts.status, ...(opts.merchantId !== undefined ? { endpoint: { merchantId: Array.isArray(opts.merchantId) ? { in: opts.merchantId } : opts.merchantId } } : {}) },
      opts,
      true,
    );
  }

  redeliverForSupport(eventId: string) {
    return this.requeue({ id: eventId });
  }

  // ---------------------------------------------------------------------------
  // Dispatch — called whenever a payment status changes
  // ---------------------------------------------------------------------------

  async dispatch(paymentInstructionId: string, eventType: WebhookEventType): Promise<void> {
    const instruction = await this.prisma.paymentInstruction.findUnique({
      where: { id: paymentInstructionId },
      include: { splits: true },
    });
    if (!instruction) return;

    const endpoints = await this.prisma.webhookEndpoint.findMany({
      where: {
        merchantId: instruction.merchantId,
        isActive: true,
        OR: [
          { events: { has: eventType } },
          { events: { has: '*' } },
        ],
      },
      select: { id: true },
    });

    if (!endpoints.length) return;

    const payload = this.buildPayload(eventType, instruction);
    const events = await this.prisma.webhookEvent.createManyAndReturn({
      data: endpoints.map(endpoint => ({
        endpointId: endpoint.id,
        paymentInstructionId,
        eventType,
        payload: payload as Prisma.InputJsonObject,
        status: 'PENDING' as const,
      })),
      select: { id: true },
    });

    // Send in the background: a slow merchant endpoint must not hold up the
    // payment request or callback that produced the event. The events are
    // already stored, so the retry job delivers anything this misses.
    for (const event of events) void this.deliverIfClaimed(event.id);
  }

  // ---------------------------------------------------------------------------
  // Retry job — runs every 30 seconds
  // ---------------------------------------------------------------------------

  @Cron(CronExpression.EVERY_30_SECONDS)
  async retryPendingEvents(): Promise<void> {
    const claimed = await this.prisma.$queryRaw<{ id: string }[]>`
      UPDATE "WebhookEvent"
      SET "nextRetryAt" = now() + make_interval(secs => ${CLAIM_LEASE_SECONDS}), "updatedAt" = now()
      WHERE id IN (
        SELECT id FROM "WebhookEvent"
        WHERE status = 'PENDING' AND attempts < ${MAX_ATTEMPTS}
          AND ("nextRetryAt" IS NULL OR "nextRetryAt" <= now())
        ORDER BY "nextRetryAt" ASC NULLS FIRST
        LIMIT 50
        FOR UPDATE SKIP LOCKED
      )
      RETURNING id`;

    for (const { id } of claimed) await this.send(id);
  }

  // ---------------------------------------------------------------------------
  // Internal delivery
  // ---------------------------------------------------------------------------

  /** Claim a single due event; only the worker that wins the claim sends it. */
  private async claim(eventId: string): Promise<boolean> {
    const updated = await this.prisma.$executeRaw`
      UPDATE "WebhookEvent"
      SET "nextRetryAt" = now() + make_interval(secs => ${CLAIM_LEASE_SECONDS}), "updatedAt" = now()
      WHERE id = ${eventId} AND status = 'PENDING'
        AND ("nextRetryAt" IS NULL OR "nextRetryAt" <= now())`;
    return updated === 1;
  }

  private async deliverIfClaimed(eventId: string): Promise<void> {
    try {
      if (await this.claim(eventId)) await this.send(eventId);
    } catch (err) {
      this.logger.error(`Webhook delivery crashed eventId=${eventId}: ${(err as Error).message}`);
    }
  }

  /** Send one already-claimed event and record the outcome. */
  async send(eventId: string): Promise<void> {
    const event = await this.prisma.webhookEvent.findUnique({
      where: { id: eventId },
      include: { endpoint: { select: { url: true, secret: true, isActive: true } } },
    });
    if (!event || event.status !== 'PENDING') return;

    if (!event.endpoint.isActive) {
      await this.prisma.webhookEvent.update({
        where: { id: eventId },
        data: { status: 'FAILED', nextRetryAt: null, lastError: 'Endpoint deactivated' },
      });
      return;
    }

    const { url, secret } = event.endpoint;
    const body = JSON.stringify(event.payload);
    const attempt = event.attempts + 1;
    let statusCode: number | undefined;

    try {
      // Re-checked per attempt: DNS can change after registration.
      await assertDeliverableUrl(url);
      const res = await axios.post(url, body, {
        headers: {
          'Content-Type': 'application/json',
          'X-Golink-Signature': signWebhookLegacy(secret, body),
          'X-Golink-Signature-V2': signWebhookV2(secret, body),
          'X-Golink-Event': event.eventType,
          'X-Golink-Delivery': eventId,
        },
        timeout: 10_000,
        maxRedirects: 0,
        validateStatus: status => status >= 200 && status < 300,
      });
      statusCode = res.status;

      await this.prisma.webhookEvent.update({
        where: { id: eventId },
        data: {
          status: 'DELIVERED',
          attempts: attempt,
          lastAttemptAt: new Date(),
          nextRetryAt: null,
          lastStatusCode: statusCode,
          lastError: null,
          deliveredAt: new Date(),
        },
      });

      this.logger.log(`Webhook delivered eventId=${eventId} attempt=${attempt}`);
    } catch (err: unknown) {
      statusCode = axios.isAxiosError(err) ? err.response?.status : undefined;
      const msg = statusCode ? `HTTP ${statusCode}` : err instanceof Error ? err.message : String(err);
      this.logger.warn(`Webhook delivery failed eventId=${eventId} attempt=${attempt} err=${msg}`);

      const isFinal = attempt >= MAX_ATTEMPTS;
      const delay = RETRY_DELAYS_MS[attempt - 1] ?? RETRY_DELAYS_MS[RETRY_DELAYS_MS.length - 1];
      const nextRetryAt = isFinal ? null : new Date(Date.now() + delay);

      await this.prisma.webhookEvent.update({
        where: { id: eventId },
        data: {
          status: isFinal ? 'FAILED' : 'PENDING',
          attempts: attempt,
          lastAttemptAt: new Date(),
          nextRetryAt,
          lastStatusCode: statusCode ?? null,
          lastError: msg.slice(0, 500),
        },
      });

      if (isFinal) {
        this.logger.error(`Webhook permanently failed eventId=${eventId} after ${attempt} attempts`);
      }
    }
  }

  private async findOwnedEndpoint(merchantId: string, endpointId: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id: endpointId, merchantId },
      select: { id: true },
    });
    if (!endpoint) throw new NotFoundException(`Webhook endpoint ${endpointId} not found`);
    return endpoint;
  }

  private async pageEvents(
    where: Prisma.WebhookEventWhereInput,
    opts: { page?: number; pageSize?: number },
    includeMerchant = false,
  ) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? Math.min(opts.pageSize, 100) : 20;
    const [items, total] = await Promise.all([
      this.prisma.webhookEvent.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          endpointId: true,
          paymentInstructionId: true,
          eventType: true,
          status: true,
          attempts: true,
          lastAttemptAt: true,
          nextRetryAt: true,
          lastStatusCode: true,
          lastError: true,
          deliveredAt: true,
          createdAt: true,
          ...(includeMerchant ? { endpoint: { select: { url: true, merchantId: true } } } : {}),
        },
      }),
      this.prisma.webhookEvent.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  // Reset an event for a fresh round of attempts (any status — a merchant may
  // need a delivered event again) and send it now.
  private async requeue(where: { id: string; endpointId?: string }) {
    const { count } = await this.prisma.webhookEvent.updateMany({
      where,
      data: { status: 'PENDING', attempts: 0, nextRetryAt: null, lastError: null },
    });
    if (!count) throw new NotFoundException(`Webhook delivery ${where.id} not found`);
    void this.deliverIfClaimed(where.id);
    return { id: where.id, requeued: true };
  }

  // ---------------------------------------------------------------------------
  // Payload builder
  // ---------------------------------------------------------------------------

  private buildPayload(
    eventType: WebhookEventType,
    instruction: Awaited<ReturnType<typeof this.prisma.paymentInstruction.findUnique>> & {
      splits?: Array<{ merchantId: string; amountMinor: number; status: string; description: string | null }>;
    },
  ): Record<string, unknown> {
    if (!instruction) return {};
    return {
      id: `evt_${instruction.id}_${eventType.replace('.', '_')}`,
      type: eventType,
      created: new Date().toISOString(),
      data: {
        paymentId: instruction.id,
        merchantId: instruction.merchantId,
        status: instruction.status,
        direction: instruction.direction,
        rail: instruction.rail,
        amountMinor: Math.round(Number(instruction.amount) * 100),
        currency: instruction.currency,
        sourceReference: instruction.sourceReference ?? null,
        description: instruction.description ?? null,
        metadata: instruction.metadata ?? null,
        ...(instruction.splits?.length
          ? {
              splits: instruction.splits.map(s => ({
                merchantId: s.merchantId,
                amountMinor: s.amountMinor,
                description: s.description,
                status: s.status,
              })),
            }
          : {}),
      },
    };
  }
}
