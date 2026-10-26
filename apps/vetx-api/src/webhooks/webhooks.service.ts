import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  Prisma,
  VetxClientType,
  WebhookDeliveryStatus,
} from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateWebhookEndpointDto,
  UpdateWebhookEndpointDto,
} from './dto/webhook-endpoint.dto';
import type { WebhookEventPayload, WebhookEventType } from './webhook-events';
import { generateWebhookSecret } from './webhook-signature';
import { assertDeliverableUrl } from './webhook-url';

// The signing secret is only ever returned on create/rotate — every other
// read leaves it out, the same "shown once" convention as API keys.
const endpointSelect = {
  id: true,
  url: true,
  description: true,
  events: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.WebhookEndpointSelect;

@Injectable()
export class WebhooksService {
  constructor(private readonly prisma: PrismaService) {}

  async createEndpoint(clientId: string, dto: CreateWebhookEndpointDto) {
    await this.assertUrlAllowed(clientId, dto.url);
    const secret = generateWebhookSecret();
    const endpoint = await this.prisma.webhookEndpoint.create({
      data: {
        clientId,
        url: dto.url,
        description: dto.description,
        events: dto.events ?? [],
        secret,
      },
      select: endpointSelect,
    });
    return { ...endpoint, secret };
  }

  listEndpoints(clientId: string) {
    return this.prisma.webhookEndpoint.findMany({
      where: { clientId },
      select: endpointSelect,
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateEndpoint(
    clientId: string,
    id: string,
    dto: UpdateWebhookEndpointDto,
  ) {
    await this.findOwnedEndpoint(clientId, id);
    if (dto.url) await this.assertUrlAllowed(clientId, dto.url);
    return this.prisma.webhookEndpoint.update({
      where: { id },
      data: dto,
      select: endpointSelect,
    });
  }

  async removeEndpoint(clientId: string, id: string) {
    await this.findOwnedEndpoint(clientId, id);
    await this.prisma.webhookEndpoint.delete({ where: { id } });
    return { id, deleted: true };
  }

  // Immediate cut-over, no overlap window — same as API key rotation.
  async rotateSecret(clientId: string, id: string) {
    await this.findOwnedEndpoint(clientId, id);
    const secret = generateWebhookSecret();
    const endpoint = await this.prisma.webhookEndpoint.update({
      where: { id },
      data: { secret },
      select: endpointSelect,
    });
    return { ...endpoint, secret };
  }

  async listDeliveries(
    clientId: string,
    endpointId: string,
    opts: { status?: WebhookDeliveryStatus; page?: number; pageSize?: number },
  ) {
    await this.findOwnedEndpoint(clientId, endpointId);
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize =
      opts.pageSize && opts.pageSize > 0 ? Math.min(opts.pageSize, 100) : 20;
    const where = { endpointId, status: opts.status };
    const [items, total] = await Promise.all([
      this.prisma.webhookDelivery.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.webhookDelivery.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  // Re-queue a delivery (typically a FAILED one) for an immediate fresh attempt.
  async redeliver(clientId: string, endpointId: string, deliveryId: string) {
    await this.findOwnedEndpoint(clientId, endpointId);
    const { count } = await this.prisma.webhookDelivery.updateMany({
      where: { id: deliveryId, endpointId },
      data: {
        status: WebhookDeliveryStatus.PENDING,
        attempts: 0,
        nextAttemptAt: new Date(),
        lastError: null,
      },
    });
    if (!count) throw new NotFoundException(`Delivery ${deliveryId} not found`);
    return this.prisma.webhookDelivery.findUniqueOrThrow({
      where: { id: deliveryId },
    });
  }

  async sendTest(clientId: string, endpointId: string) {
    const endpoint = await this.findOwnedEndpoint(clientId, endpointId);
    const payload = buildPayload('webhook.test', {
      endpointId,
      message: 'Test event from Golink VetX',
    });
    return this.prisma.webhookDelivery.create({
      data: {
        endpointId: endpoint.id,
        eventId: payload.id,
        eventType: payload.type,
        payload: payload as object,
      },
    });
  }

  /**
   * Fan an event out to every active endpoint of `clientId` subscribed to it.
   * Pass the transaction client of the change that produced the event so the
   * outbox rows commit (or roll back) atomically with it.
   */
  async enqueue(
    tx: Prisma.TransactionClient,
    clientId: string,
    type: WebhookEventType,
    data: Record<string, unknown>,
  ) {
    const endpoints = await tx.webhookEndpoint.findMany({
      where: {
        clientId,
        isActive: true,
        OR: [{ events: { isEmpty: true } }, { events: { has: type } }],
      },
      select: { id: true },
    });
    if (!endpoints.length) return;
    const payload = buildPayload(type, data);
    await tx.webhookDelivery.createMany({
      data: endpoints.map((e) => ({
        endpointId: e.id,
        eventId: payload.id,
        eventType: type,
        payload: payload as object,
      })),
    });
  }

  private async findOwnedEndpoint(clientId: string, id: string) {
    const endpoint = await this.prisma.webhookEndpoint.findFirst({
      where: { id, clientId },
    });
    if (!endpoint)
      throw new NotFoundException(`Webhook endpoint ${id} not found`);
    return endpoint;
  }

  private async assertUrlAllowed(clientId: string, url: string) {
    const client = await this.prisma.vetxClient.findUniqueOrThrow({
      where: { id: clientId },
      select: { type: true },
    });
    try {
      await assertDeliverableUrl(url, client.type === VetxClientType.INTERNAL);
    } catch (err) {
      throw new BadRequestException((err as Error).message);
    }
  }
}

function buildPayload(
  type: WebhookEventType,
  data: Record<string, unknown>,
): WebhookEventPayload {
  return {
    id: `evt_${randomUUID()}`,
    type,
    createdAt: new Date().toISOString(),
    data,
  };
}
