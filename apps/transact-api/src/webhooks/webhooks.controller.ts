import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { IsArray, IsString, IsUrl, ArrayNotEmpty } from 'class-validator';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ApiClient } from '../auth/api-key-context.decorator';
import type { ApiClientContext } from '../auth/api-key.guard';
import { WebhooksService, WEBHOOK_EVENTS } from './webhooks.service';

class RegisterWebhookDto {
  @ApiProperty({
    description: 'HTTPS URL that will receive POST requests for subscribed events. Must be reachable from the internet.',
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
- \`X-Golink-Signature: sha256=<hmac>\` — HMAC-SHA256 of the raw body using your endpoint \`secret\`
- \`X-Golink-Event: payment.succeeded\` — event type

**Verifying signatures (Node.js example):**
\`\`\`js
const sig = 'sha256=' + crypto
  .createHmac('sha256', endpointSecret)
  .update(rawBody)
  .digest('hex');
if (sig !== req.headers['x-golink-signature']) throw new Error('Invalid signature');
\`\`\`

**Retry policy:** Failed deliveries (non-2xx or timeout) are retried up to 5 times with exponential back-off (1m, 5m, 30m, 2h, 8h).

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
}
