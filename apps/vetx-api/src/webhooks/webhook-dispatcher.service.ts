import { Injectable, Logger } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { VetxClientType, WebhookDeliveryStatus } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { SIGNATURE_HEADER, signWebhookPayload } from './webhook-signature';
import { assertDeliverableUrl } from './webhook-url';

const BATCH_SIZE = 20;
const REQUEST_TIMEOUT_MS = 10_000;
// How long a claimed row stays invisible to other pollers/instances while
// it's being sent. Comfortably longer than REQUEST_TIMEOUT_MS.
const CLAIM_LEASE_SECONDS = 60;
// Delay before attempt N+1 after attempt N fails; exhausting the list marks
// the delivery FAILED (~1.8 days end to end). Clients can redeliver manually.
export const RETRY_DELAYS_MS = [
  60_000,
  5 * 60_000,
  30 * 60_000,
  2 * 3_600_000,
  6 * 3_600_000,
  12 * 3_600_000,
  24 * 3_600_000,
];
export const MAX_ATTEMPTS = RETRY_DELAYS_MS.length + 1;

@Injectable()
export class WebhookDispatcherService {
  private readonly logger = new Logger(WebhookDispatcherService.name);
  private running = false;

  constructor(private readonly prisma: PrismaService) {}

  @Interval(10_000)
  async tick() {
    if (this.running) return;
    this.running = true;
    try {
      const ids = await this.claimDue();
      await Promise.all(ids.map((id) => this.deliver(id)));
    } catch (err) {
      this.logger.error(
        `Webhook dispatch tick failed: ${(err as Error).message}`,
      );
    } finally {
      this.running = false;
    }
  }

  // SKIP LOCKED + lease so a second vetx-api instance never double-sends.
  private async claimDue(): Promise<string[]> {
    const rows = await this.prisma.$queryRaw<{ id: string }[]>`
      UPDATE "WebhookDelivery"
      SET "nextAttemptAt" = now() + make_interval(secs => ${CLAIM_LEASE_SECONDS}), "updatedAt" = now()
      WHERE id IN (
        SELECT id FROM "WebhookDelivery"
        WHERE status = 'PENDING' AND "nextAttemptAt" <= now()
        ORDER BY "nextAttemptAt"
        LIMIT ${BATCH_SIZE}
        FOR UPDATE SKIP LOCKED
      )
      RETURNING id`;
    return rows.map((r) => r.id);
  }

  async deliver(id: string) {
    const delivery = await this.prisma.webhookDelivery.findUnique({
      where: { id },
      include: {
        endpoint: {
          include: { client: { select: { type: true, isActive: true } } },
        },
      },
    });
    if (!delivery || delivery.status !== WebhookDeliveryStatus.PENDING) return;

    const { endpoint } = delivery;
    if (!endpoint.isActive || !endpoint.client.isActive) {
      await this.prisma.webhookDelivery.update({
        where: { id },
        data: {
          status: WebhookDeliveryStatus.FAILED,
          lastError: 'Endpoint or client is disabled',
        },
      });
      return;
    }

    const attempts = delivery.attempts + 1;
    let statusCode: number | undefined;
    let error: string | undefined;
    try {
      // Re-checked per attempt: DNS can change after the URL was registered.
      await assertDeliverableUrl(
        endpoint.url,
        endpoint.client.type === VetxClientType.INTERNAL,
      );
      const body = JSON.stringify(delivery.payload);
      const res = await fetch(endpoint.url, {
        method: 'POST',
        redirect: 'manual',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'Golink-VetX-Webhooks/1.0',
          'X-Vetx-Event': delivery.eventType,
          'X-Vetx-Delivery': delivery.id,
          [SIGNATURE_HEADER]: signWebhookPayload(endpoint.secret, body),
        },
        body,
      });
      statusCode = res.status;
      await res.body?.cancel();
      if (!res.ok) error = `HTTP ${res.status}`;
    } catch (err) {
      error = (err as Error).message;
    }

    if (!error) {
      await this.prisma.webhookDelivery.update({
        where: { id },
        data: {
          status: WebhookDeliveryStatus.SUCCEEDED,
          attempts,
          lastStatusCode: statusCode,
          lastError: null,
          deliveredAt: new Date(),
        },
      });
      return;
    }

    const exhausted = attempts >= MAX_ATTEMPTS;
    if (exhausted)
      this.logger.warn(
        `Webhook delivery ${id} to ${endpoint.url} failed permanently: ${error}`,
      );
    await this.prisma.webhookDelivery.update({
      where: { id },
      data: {
        status: exhausted
          ? WebhookDeliveryStatus.FAILED
          : WebhookDeliveryStatus.PENDING,
        attempts,
        lastStatusCode: statusCode ?? null,
        lastError: error.slice(0, 500),
        nextAttemptAt: exhausted
          ? undefined
          : new Date(Date.now() + RETRY_DELAYS_MS[attempts - 1]),
      },
    });
  }
}
