import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiParam, ApiProperty, ApiPropertyOptional, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ApiClient } from '../auth/api-key-context.decorator';
import type { ApiClientContext } from '../auth/api-key.guard';
import { StoredPaymentMethodsService } from './stored-payment-methods.service';

class RegisterMobileWalletDto {
  @ApiProperty({
    description: 'Mobile money network.',
    enum: ['MPESA', 'ECOCASH'],
    example: 'MPESA',
  })
  @IsEnum(['MPESA', 'ECOCASH'])
  walletRail!: 'MPESA' | 'ECOCASH';

  @ApiProperty({
    description: 'Customer mobile number in 266XXXXXXXX format (Lesotho M-PESA / EcoCash).',
    example: '26662227190',
    pattern: '^266\\d{8}$',
  })
  @IsString()
  @Matches(/^266\d{8}$/, { message: 'mobileNumber must be in 266XXXXXXXX format' })
  mobileNumber!: string;

  @ApiPropertyOptional({
    description: 'Your internal customer identifier. Stored for reconciliation — not sent to the PSP.',
    example: 'cust-abc-123',
  })
  @IsOptional() @IsString()
  customerId?: string;
}

@ApiTags('Stored Payment Methods')
@ApiSecurity('ApiKey')
@ApiHeader({ name: 'X-Api-Key', description: 'Merchant API key', required: true })
@Controller('stored-payment-methods')
@UseGuards(ApiKeyGuard)
export class StoredPaymentMethodsController {
  constructor(private readonly service: StoredPaymentMethodsService) {}

  @Post('mobile-wallet')
  @ApiOperation({
    summary: 'Register a mobile wallet',
    description: `Registers a customer mobile number as a stored payment method for use in subscriptions and repeat charges.

**Card tokens** are registered automatically during the iVeri 3DS enrollment flow — do not use this endpoint for cards.

**M-PESA Direct Debit mandates** are registered via \`POST /mandates\` — this endpoint is for simple USSD-push wallet references only.

The returned \`id\` (UUID) is used as \`storedPaymentMethodId\` when creating a subscription or submitting a payment instruction.`,
  })
  @ApiResponse({
    status: 201,
    description: 'Mobile wallet registered',
    schema: { example: { id: 'uuid', kind: 'MOBILE_WALLET', walletRail: 'MPESA', mobileNumber: '26662227190', isActive: true, isSettlementAccount: false, createdAt: '2026-06-29T10:00:00.000Z' } },
  })
  register(@Body() dto: RegisterMobileWalletDto, @ApiClient() client: ApiClientContext) {
    return this.service.registerMobileWallet(client.merchantId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List stored payment methods',
    description: 'Returns all active stored payment methods (card tokens, mobile wallets, and mandates) for this merchant.',
  })
  @ApiResponse({ status: 200, description: 'Array of stored payment method records' })
  list(@ApiClient() client: ApiClientContext) {
    return this.service.list(client.merchantId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a stored payment method' })
  @ApiParam({ name: 'id', description: 'StoredPaymentMethod UUID' })
  @ApiResponse({ status: 200, description: 'Stored payment method record' })
  @ApiResponse({ status: 404, description: 'Not found or belongs to a different merchant' })
  findOne(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.findOne(id, client.merchantId);
  }

  @Patch(':id/settlement-account')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Set as settlement account',
    description: `Designates this stored payment method as the merchant's default payout destination.

Payout runs disburse collected split funds to this account (via B2C or EFT depending on the rail). Only mobile wallets and bank accounts can be settlement accounts — card tokens are not eligible.

Only one settlement account is active per merchant at any time. Calling this on a second SPM automatically clears the previous designation.`,
  })
  @ApiParam({ name: 'id', description: 'StoredPaymentMethod UUID' })
  @ApiResponse({ status: 200, description: 'Settlement account updated' })
  @ApiResponse({ status: 422, description: 'Card tokens cannot be used as settlement accounts' })
  setSettlementAccount(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.setSettlementAccount(id, client.merchantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Deactivate a stored payment method',
    description: 'Marks the stored payment method inactive. Any subscription or mandate referencing it should be updated or cancelled.',
  })
  @ApiParam({ name: 'id', description: 'StoredPaymentMethod UUID' })
  @ApiResponse({ status: 200, description: 'Deactivated' })
  deactivate(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.service.deactivate(id, client.merchantId);
  }
}
