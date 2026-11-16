import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  ParseEnumPipe,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { WebhookDeliveryStatus } from '../../generated/prisma';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { CallingClient } from '../auth/vetx-client-context.decorator';
import type { VetxClientContext } from '../auth/api-key.guard';
import {
  CreateWebhookEndpointDto,
  UpdateWebhookEndpointDto,
} from './dto/webhook-endpoint.dto';
import { WebhooksService } from './webhooks.service';
import { Audit } from '../audit/audit';

// Each client registers its own endpoints. Every POST carries
// X-Vetx-Signature: t=<unix>,v1=<HMAC-SHA256(secret, "<t>.<body>")>.
@ApiTags('webhooks')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('webhook-endpoints')
export class WebhooksController {
  constructor(private readonly webhooks: WebhooksService) {}

  @Post()
  @Audit('webhook_endpoint.create', 'webhook_endpoint')
  @ApiOperation({
    summary: 'Register a webhook endpoint (signing secret is returned once)',
  })
  create(
    @CallingClient() client: VetxClientContext,
    @Body() dto: CreateWebhookEndpointDto,
  ) {
    return this.webhooks.createEndpoint(client.clientId, dto);
  }

  @Get()
  @ApiOperation({ summary: "List the calling client's webhook endpoints" })
  list(@CallingClient() client: VetxClientContext) {
    return this.webhooks.listEndpoints(client.clientId);
  }

  @Patch(':id')
  @Audit('webhook_endpoint.update', 'webhook_endpoint')
  @ApiOperation({
    summary: 'Update URL, subscribed events, or enable/disable an endpoint',
  })
  update(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
    @Body() dto: UpdateWebhookEndpointDto,
  ) {
    return this.webhooks.updateEndpoint(client.clientId, id, dto);
  }

  @Delete(':id')
  @Audit('webhook_endpoint.delete', 'webhook_endpoint')
  @ApiOperation({ summary: 'Delete an endpoint and its delivery history' })
  remove(@CallingClient() client: VetxClientContext, @Param('id') id: string) {
    return this.webhooks.removeEndpoint(client.clientId, id);
  }

  @Post(':id/rotate-secret')
  @Audit('webhook_endpoint.rotate_secret', 'webhook_endpoint')
  @ApiOperation({
    summary: 'Issue a new signing secret (old one stops working immediately)',
  })
  rotateSecret(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
  ) {
    return this.webhooks.rotateSecret(client.clientId, id);
  }

  @Post(':id/test')
  @ApiOperation({ summary: 'Queue a webhook.test event to this endpoint' })
  sendTest(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
  ) {
    return this.webhooks.sendTest(client.clientId, id);
  }

  @Get(':id/deliveries')
  @ApiOperation({ summary: 'Delivery log for an endpoint, newest first' })
  listDeliveries(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
    @Query('status', new ParseEnumPipe(WebhookDeliveryStatus, { optional: true })) status?: WebhookDeliveryStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.webhooks.listDeliveries(client.clientId, id, {
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Post(':id/deliveries/:deliveryId/redeliver')
  @ApiOperation({
    summary: 'Re-queue a delivery for an immediate fresh attempt',
  })
  redeliver(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
    @Param('deliveryId') deliveryId: string,
  ) {
    return this.webhooks.redeliver(client.clientId, id, deliveryId);
  }
}
