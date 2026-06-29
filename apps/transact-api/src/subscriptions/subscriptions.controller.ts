import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiResponse, ApiSecurity, ApiTags, ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsISO8601,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ApiClient } from '../auth/api-key-context.decorator';
import type { ApiClientContext } from '../auth/api-key.guard';
import { SubscriptionsService } from './subscriptions.service';

class CreateSubscriptionDto {
  @ApiProperty({
    description: 'UUID of a stored payment method (card token or mobile wallet). Create via the 3DS enrollment flow (card) or POST /stored-payment-methods/mobile-wallet (mobile).',
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString()
  storedPaymentMethodId!: string;

  @ApiProperty({
    description: 'Amount to collect per cycle, in minor units (lisente/cents). LSL 50.00 = 5000.',
    example: 5000,
    minimum: 1,
  })
  @IsInt() @Min(1)
  amountMinor!: number;

  @ApiProperty({ description: '3-letter ISO 4217 currency code.', example: 'LSL' })
  @IsString() @Matches(/^[A-Z]{3}$/)
  currency!: string;

  @ApiProperty({
    description: 'How often to charge. Card subscriptions use MIT (no customer interaction). Mobile money triggers a USSD push each cycle.',
    enum: ['DAILY', 'WEEKLY', 'MONTHLY'],
    example: 'MONTHLY',
  })
  @IsEnum(['DAILY', 'WEEKLY', 'MONTHLY'])
  interval!: 'DAILY' | 'WEEKLY' | 'MONTHLY';

  @ApiPropertyOptional({
    description: 'ISO 8601 timestamp for the first charge. Defaults to immediate (next scheduler tick).',
    example: '2026-07-01T00:00:00Z',
  })
  @IsOptional() @IsISO8601()
  startAt?: string;

  @ApiPropertyOptional({
    description: 'Maximum consecutive failed attempts before the subscription is marked EXHAUSTED. Defaults to 3.',
    example: 3,
    minimum: 1,
  })
  @IsOptional() @IsInt() @Min(1)
  maxAttempts?: number;

  @ApiPropertyOptional({ description: 'Description shown on each payment instruction created by this subscription.', example: 'Monthly health cover — IthembaHealth' })
  @IsOptional() @IsString()
  description?: string;

  @ApiPropertyOptional({ description: 'Your internal reference for this subscription (policy number, plan ID, etc.).', example: 'PLAN-2026-00099' })
  @IsOptional() @IsString()
  sourceReference?: string;

  @ApiPropertyOptional({ description: 'Arbitrary key-value metadata stored with each payment cycle.', example: { planId: 'basic', customerId: 'cust-456' } })
  @IsOptional() @IsObject()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'Payer identity to store on each payment instruction. Defaults to empty object if omitted.', example: { name: 'Mohau Ramakhula', phone: '26662227190' } })
  @IsOptional() @IsObject()
  payer?: Record<string, unknown>;
}

@ApiTags('Subscriptions')
@ApiSecurity('ApiKey')
@ApiHeader({ name: 'X-Api-Key', required: true })
@Controller('subscriptions')
@UseGuards(ApiKeyGuard)
export class SubscriptionsController {
  constructor(private readonly service: SubscriptionsService) {}

  @Post()
  @ApiOperation({
    summary: 'Create a recurring subscription',
    description: `Creates a recurring payment schedule against a stored payment method.

**Card (CARD_MIT):** Uses iVeri MIT — no customer action per cycle. Enroll the card via the 3DS flow first to get a stored token.

**M-PESA Direct Debit:** Use a mandate \`id\` from \`POST /mandates\` as \`storedPaymentMethodId\`. Each cycle is a silent direct debit — no USSD push.

**M-PESA / EcoCash (USSD):** Stores the mobile wallet from \`POST /stored-payment-methods/mobile-wallet\`. Each cycle sends a USSD push; the customer must approve on their handset.

**Retry policy:** On failure, the scheduler retries the following day. After \`maxAttempts\` consecutive failures the subscription moves to \`EXHAUSTED\` — no further attempts.

**Status lifecycle:** \`PENDING\` → \`ACTIVE\` (after first successful charge) → \`PAUSED\` | \`CANCELLED\` | \`EXHAUSTED\``,
  })
  @ApiResponse({ status: 201, description: 'Subscription created', schema: { example: { id: 'uuid', status: 'ACTIVE', interval: 'MONTHLY', amountMinor: 5000, currency: 'LSL', nextRunAt: '2026-07-01T00:00:00.000Z' } } })
  @ApiResponse({ status: 422, description: 'Stored payment method not found or invalid' })
  create(@Body() dto: CreateSubscriptionDto, @ApiClient() client: ApiClientContext) {
    return this.service.create(client.merchantId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List subscriptions', description: 'Returns all subscriptions for this merchant, ordered by creation date descending.' })
  @ApiResponse({ status: 200, description: 'Array of subscription records' })
  findAll(@ApiClient() client: ApiClientContext) {
    return this.service.findAll(client.merchantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a subscription', description: 'Returns the subscription with its recent payment instructions.' })
  @ApiParam({ name: 'id', description: 'Subscription UUID' })
  @ApiResponse({ status: 200, description: 'Subscription with recent payment history' })
  @ApiResponse({ status: 404, description: 'Subscription not found' })
  findOne(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.findOne(id, client.merchantId);
  }

  @Post(':id/pause')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Pause a subscription', description: 'Suspends billing. No charges are made until the subscription is resumed. Use when a customer requests a temporary break.' })
  @ApiParam({ name: 'id', description: 'Subscription UUID' })
  @ApiResponse({ status: 200, description: 'Subscription paused' })
  pause(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.pause(id, client.merchantId);
  }

  @Post(':id/resume')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Resume a paused subscription', description: 'Re-activates billing. The next charge runs at the next scheduled interval from today.' })
  @ApiParam({ name: 'id', description: 'Subscription UUID' })
  @ApiResponse({ status: 200, description: 'Subscription resumed' })
  resume(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.resume(id, client.merchantId);
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a subscription permanently', description: 'Terminates the subscription. No further charges are made. This action is irreversible.' })
  @ApiParam({ name: 'id', description: 'Subscription UUID' })
  @ApiResponse({ status: 200, description: 'Subscription cancelled' })
  cancel(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.cancel(id, client.merchantId);
  }
}
