import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import {
  IsArray,
  IsInt,
  IsISO8601,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { AuthUser } from '../auth/auth.types';
import { assertMerchantAccess, merchantScope } from '../auth/merchant-scope';
import { PermissionCodes } from '../auth/permissions.constants';
import { PaymentLinksService } from './payment-links.service';

class CreatePaymentLinkDto {
  @ApiProperty({ description: 'Merchant UUID that will receive the payment', example: 'uuid' })
  @IsNotEmpty() @IsString() merchantId!: string;

  @ApiProperty({ description: 'Display title shown on the payment page', example: 'Monthly Health Cover' })
  @IsNotEmpty() @IsString() title!: string;

  @ApiPropertyOptional({ description: 'Additional description shown to the payer', example: 'IthembaHealth basic plan — LSL 150/month' })
  @IsOptional() @IsString() description?: string;

  @ApiPropertyOptional({ description: 'Fixed amount in minor units. Omit to let the payer enter an amount.', example: 15000, minimum: 1 })
  @IsOptional() @IsInt() @Min(1) amountMinor?: number;

  @ApiProperty({ description: '3-letter ISO 4217 currency code', example: 'LSL' })
  @IsNotEmpty() @IsString() currency!: string;

  @ApiPropertyOptional({ description: 'Restrict to specific rails. Omit to allow all configured rails.', example: ['MPESA', 'CARD'], type: [String] })
  @IsOptional() @IsArray() allowedRails?: string[];

  @ApiPropertyOptional({ description: 'ISO 8601 expiry timestamp. Link returns 404 after this date.', example: '2026-12-31T23:59:59Z' })
  @IsOptional() @IsISO8601() expiresAt?: string;

  @ApiPropertyOptional({ description: 'Maximum number of times this link can be used. Omit for unlimited.', example: 1, minimum: 1 })
  @IsOptional() @IsInt() @Min(1) maxUses?: number;

  @ApiPropertyOptional({ description: 'Pre-fill the recipient name on the payment page', example: 'Mohau Ramakhula' })
  @IsOptional() @IsString() recipientName?: string;

  @ApiPropertyOptional({ description: 'Pre-fill the recipient phone for SMS notification', example: '26662227190' })
  @IsOptional() @IsString() recipientPhone?: string;

  @ApiPropertyOptional({ description: 'Pre-fill the recipient email for email notification', example: 'mo@example.com' })
  @IsOptional() @IsString() recipientEmail?: string;
}

class NotifyPaymentLinkDto {
  @ApiProperty({ description: 'Notification channels to use', example: ['sms', 'whatsapp'], enum: ['sms', 'email', 'whatsapp'], type: [String] })
  @IsArray() channels!: string[];
}

@ApiTags('Payment Links (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@Controller('admin/payment-links')
export class PaymentLinksController {
  constructor(private readonly service: PaymentLinksService) {}

  @Get()
  @RequirePermission(PermissionCodes.PAYMENT_LINKS_READ)
  @ApiOperation({ summary: 'List payment links', description: 'Returns all payment links, optionally filtered by merchant.' })
  @ApiQuery({ name: 'merchantId', required: false, description: 'Filter by merchant UUID' })
  @ApiResponse({ status: 200, description: 'Array of payment link records' })
  findAll(@Req() req: { user: AuthUser }, @Query('merchantId') merchantId?: string) {
    return this.service.findAll(merchantScope(req.user, merchantId));
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.PAYMENT_LINKS_READ)
  @ApiOperation({ summary: 'Get a payment link', description: 'Returns a single payment link with its usage count.' })
  @ApiParam({ name: 'id', description: 'Payment link UUID' })
  @ApiResponse({ status: 200, description: 'Payment link record' })
  @ApiResponse({ status: 404, description: 'Not found' })
  findOne(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    return this.inScope(req.user, id);
  }

  /** Loads the link and 404s if its merchant is outside the caller's scope. */
  private async inScope(user: AuthUser, id: string) {
    const link = await this.service.findOne(id);
    assertMerchantAccess(user, link.merchantId);
    return link;
  }

  @Post()
  @RequirePermission(PermissionCodes.PAYMENT_LINKS_MANAGE)
  @ApiOperation({
    summary: 'Create a payment link',
    description: `Creates a shareable payment link. The public-facing URL is \`https://transact.golink.co.ls/pay/:shortCode\`.

Set \`amountMinor\` for a fixed-amount link (invoice / bill). Omit it for an open-amount link (donation / top-up).

Set \`maxUses: 1\` for one-time use links (e.g. single invoice). Omit for reusable links.`,
  })
  @ApiResponse({ status: 201, description: 'Payment link created', schema: { example: { id: 'uuid', shortCode: 'ABC123', url: 'https://transact.golink.co.ls/pay/ABC123', title: 'Monthly Health Cover', amountMinor: 15000, currency: 'LSL' } } })
  create(@Body() dto: CreatePaymentLinkDto) {
    return this.service.create(dto);
  }

  @Delete(':id')
  @RequirePermission(PermissionCodes.PAYMENT_LINKS_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a payment link', description: 'Deactivates the link — the public URL returns 404 immediately. Payments already collected are unaffected.' })
  @ApiParam({ name: 'id', description: 'Payment link UUID' })
  @ApiResponse({ status: 200, description: 'Link cancelled' })
  async cancel(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    await this.inScope(req.user, id);
    return this.service.cancel(id);
  }

  @Post(':id/notify')
  @RequirePermission(PermissionCodes.PAYMENT_LINKS_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send payment link notification', description: 'Sends the payment link URL to the recipient via the specified channels. Requires \`recipientPhone\` / \`recipientEmail\` to be set on the link.' })
  @ApiParam({ name: 'id', description: 'Payment link UUID' })
  @ApiResponse({ status: 200, description: 'Notification dispatched' })
  async notify(@Param('id') id: string, @Body() dto: NotifyPaymentLinkDto, @Req() req: { user: AuthUser }) {
    await this.inScope(req.user, id);
    return this.service.notify(id, dto.channels);
  }
}
