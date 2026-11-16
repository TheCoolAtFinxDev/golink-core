import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiProperty, ApiQuery, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { WebhookDeliveryStatus } from '../../generated/prisma';
import { IsArray, IsString, IsUrl, ArrayNotEmpty } from 'class-validator';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ApiClient } from '../auth/api-key-context.decorator';
import type { ApiClientContext } from '../auth/api-key.guard';
import { WebhooksService, WEBHOOK_EVENTS } from './webhooks.service';

class RegisterWebhookDto {
  @ApiProperty({
    description: 'HTTPS URL that will receive POST requests for subscribed events. Must be publicly reachable — private, loopback and link-local addresses are refused, and redirects are not followed.',
    example: 'https://yourapp.com/webhooks/golink',
  })
  @IsUrl({ require_tld: false }, { message: 'url must be a valid URL' })
  url!: string;

  @ApiProperty({
    description: `Array of event types to subscribe to. Use \`["*"]\` to receive all events.

Available events: \`${WEBHOOK_EVENTS.join('`, `')}\``,
    example: ['payment.succeeded', 'payment.failed'],
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  events!: string[];
}

@ApiTags('Webhooks')
@ApiSecurity('ApiKey')
@ApiHeader({ name: 'X-Api-Key', description: 'Merchant API key', required: true })
@Controller('webhooks')
@UseGuards(ApiKeyGuard)
export class WebhooksController {
  constructor(private readonly webhooks: WebhooksService) {}

  @Post()
  @ApiOperation({
    summary: 'Register a webhook endpoint',
    description: `Registers a URL to receive payment event notifications via HTTP POST.

**Delivery:** Each event is delivered with a JSON body and the following headers:
- \`X-Golink-Signature-V2: t=<unix seconds>,v1=<hmac>\` — HMAC-SHA256 of \`"<t>.<raw body>"\` using your endpoint \`secret\`. **Use this one**: the signed timestamp lets you reject replayed deliveries.
- \`X-Golink-Signature: sha256=<hmac>\` — HMAC-SHA256 of the raw body alone. Deprecated; kept so existing integrations keep working.
- \`X-Golink-Event: payment.succeeded\` — event type
- \`X-Golink-Delivery: <uuid>\` — this delivery. The body's \`id\` is the same across retries and redeliveries; de-duplicate on it.

**Verifying signatures (Node.js example):**
\`\`\`js
const [t, v1] = req.headers['x-golink-signature-v2'].split(',').map(p => p.split('=')[1]);
const expected = crypto.createHmac('sha256', endpointSecret).update(\`\${t}.\${rawBody}\`).digest('hex');
if (!crypto.timingSafeEqual(Buffer.from(v1, 'hex'), Buffer.from(expected, 'hex'))) throw new Error('Invalid signature');
if (Math.abs(Date.now() / 1000 - Number(t)) > 300) throw new Error('Stale delivery');
\`\`\`

**Retry policy:** Failed deliveries (non-2xx, timeout or redirect) are attempted up to 5 times in total, with delays of 1m, 5m, 30m and 2h between attempts. See \`GET /webhooks/:id/deliveries\` for the outcome of each event, and redeliver with \`POST /webhooks/:id/deliveries/:deliveryId/redeliver\`.

**Secret:** The \`secret\` field in the response is shown **only once**. Store it securely — it cannot be retrieved again. If lost, deactivate and re-register the endpoint.`,
  })
  @ApiResponse({
    status: 201,
    description: 'Endpoint registered. The secret is shown only on creation.',
    schema: {
      example: {
        id: 'uuid',
        url: 'https://yourapp.com/webhooks/golink',
        events: ['payment.succeeded', 'payment.failed'],
        secret: 'whsec_abc123…',
        isActive: true,
        createdAt: '2026-06-29T10:00:00.000Z',
      },
    },
  })
  register(@Body() dto: RegisterWebhookDto, @ApiClient() client: ApiClientContext) {
    return this.webhooks.register(client.merchantId, dto.url, dto.events);
  }

  @Get()
  @ApiOperation({
    summary: 'List webhook endpoints',
    description: 'Returns all active webhook endpoints for this merchant. The \`secret\` field is never returned after initial registration.',
  })
  @ApiResponse({ status: 200, description: 'Array of webhook endpoint records (secret omitted)' })
  list(@ApiClient() client: ApiClientContext) {
    return this.webhooks.list(client.merchantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deactivate a webhook endpoint', description: 'Marks the endpoint inactive. No further deliveries are made. Create a new endpoint if you need to restore delivery.' })
  @ApiParam({ name: 'id', description: 'Webhook endpoint UUID' })
  @ApiResponse({ status: 200, description: 'Endpoint deactivated' })
  @ApiResponse({ status: 404, description: 'Endpoint not found or belongs to a different merchant' })
  deactivate(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.webhooks.deactivate(id, client.merchantId);
  }

  @Get(':id/deliveries')
  @ApiOperation({ summary: 'Delivery log for an endpoint', description: 'Most recent first. Includes the attempt count, last HTTP status and error, and when it was delivered.' })
  @ApiParam({ name: 'id', description: 'Webhook endpoint UUID' })
  @ApiQuery({ name: 'status', required: false, enum: WebhookDeliveryStatus })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'pageSize', required: false, description: 'Max 100' })
  listDeliveries(
    @Param('id') id: string,
    @ApiClient() client: ApiClientContext,
    @Query('status', new ParseEnumPipe(WebhookDeliveryStatus, { optional: true })) status?: WebhookDeliveryStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.webhooks.listDeliveries(client.merchantId, id, {
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Post(':id/deliveries/:deliveryId/redeliver')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Redeliver an event', description: 'Sends the event again now, with a fresh set of retries. Works for delivered and failed events alike.' })
  @ApiParam({ name: 'id', description: 'Webhook endpoint UUID' })
  @ApiParam({ name: 'deliveryId', description: 'Delivery UUID (X-Golink-Delivery)' })
  redeliver(@Param('id') id: string, @Param('deliveryId') deliveryId: string, @ApiClient() client: ApiClientContext) {
    return this.webhooks.redeliver(client.merchantId, id, deliveryId);
  }
}
