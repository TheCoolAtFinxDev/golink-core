import {
  Body,
  Controller,
  Get,
  HttpCode,
  Headers,
  HttpStatus,
  OnModuleInit,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiExcludeController, ApiOperation, ApiSecurity, ApiTags, ApiHeader, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Min,
  IsNumberString,
  MaxLength,
} from 'class-validator';

class ListPaymentsQueryDto {
  @IsOptional() @IsEnum(['PENDING','PROCESSING','SUCCEEDED','FAILED','CANCELLED'])
  status?: string;

  @IsOptional() @IsString()
  from?: string;

  @IsOptional() @IsString()
  to?: string;

  @IsOptional() @IsEnum(['CARD','MPESA','ECOCASH','EFT','CPAY','PAYSLIP'])
  rail?: string;

  @IsOptional() @IsNumberString()
  limit?: number;

  @IsOptional() @IsNumberString()
  offset?: number;

  @IsOptional() @IsEnum(['json','csv'])
  format?: 'json' | 'csv';
}

class RefundPaymentDto {
  @IsOptional() @IsInt() @Min(1)
  amountMinor?: number;

  @IsOptional() @IsString()
  reason?: string;
}
import { ApiKeyGuard } from '../auth/api-key.guard';
import { toCsv } from '../common/csv';
import { ApiClient } from '../auth/api-key-context.decorator';
import type { ApiClientContext } from '../auth/api-key.guard';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly, assertMerchantAccess, merchantScope, redactSecrets } from '../auth/merchant-scope';
import { providerOutcome } from './payment-outcome';
import { PermissionCodes } from '../auth/permissions.constants';
import type { AuthUser } from '../auth/auth.types';
import { ApprovalsService } from '../approvals/approvals.service';
import { FourEyesActions } from '../approvals/four-eyes';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, RailDto } from './dto/create-payment.dto';
import { CollectInternalKeyGuard } from './collect-internal-key.guard';

class AdminPaymentActionDto {
  @IsOptional() @IsString() reason?: string;
}

class ConfirmOtpDto {
  @IsNotEmpty() @IsString() otp!: string;
}

class AdminCreatePaymentDto {
  @IsNotEmpty() @IsString() merchantId!: string;
  @IsEnum(['DEBIT', 'CREDIT']) direction!: 'DEBIT' | 'CREDIT';
  @IsEnum(['CARD', 'MPESA', 'ECOCASH', 'EFT', 'CPAY', 'PAYSLIP']) rail!: 'CARD' | 'MPESA' | 'ECOCASH' | 'EFT' | 'CPAY' | 'PAYSLIP';
  @IsInt() @Min(1) amountMinor!: number;
  @IsNotEmpty() @IsString() currency!: string;
  @IsObject() payer!: Record<string, unknown>;
  @IsObject() payee!: Record<string, unknown>;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() sourceReference?: string;
  /** Generated once per form by the portal; a resubmit/double click returns the first payment. */
  @IsOptional() @IsString() @MaxLength(100) idempotencyKey?: string;
}

class InternalCollectCreatePaymentDto {
  @IsNotEmpty() @IsString() billId!: string;
  @IsNotEmpty() @IsString() billerId!: string;
  @IsNotEmpty() @IsString() organizationId!: string;
  @IsEnum(RailDto) rail!: RailDto;
  @IsNotEmpty() @IsString() idempotencyKey!: string;
  @IsInt() @Min(1) amountMinor!: number;
  @IsNotEmpty() @IsString() currency!: string;
  @IsObject() payer!: Record<string, unknown>;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() sourceReference?: string;
  @IsOptional() @IsObject() metadata?: Record<string, unknown>;
}

@ApiTags('Payments')
@ApiSecurity('ApiKey')
@ApiHeader({
  name: 'X-Api-Key',
  description: 'Merchant API key — format: glk_live_<key>. Obtained from the Golink Transact portal.',
  required: true,
})
@Controller('payments')
@UseGuards(ApiKeyGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({
    summary: 'Submit a payment instruction',
    description: `Submits a payment instruction to the gateway. Routing to the correct PSP and transaction type is automatic.

**Idempotency:** The same \`idempotencyKey\` (scoped per merchant) always returns the original response — safe to retry on network failures.

**Transaction type routing (automatic):**
| Condition | Type | Action |
|---|---|---|
| MPESA DEBIT, no storedPaymentMethodId | C2B | USSD push to \`payer.phone\` |
| MPESA DEBIT, storedPaymentMethodId = mandate | DIRECT_DEBIT | Silent charge, no USSD |
| MPESA CREDIT, payee.phone | B2C | Disburse to phone wallet |
| MPESA CREDIT, payee.shortCode | B2B | Pay to business shortcode |
| CARD DEBIT, cardData | CARD_CIT | Card-present / e-commerce |
| CARD DEBIT, storedPaymentMethodId | CARD_MIT | Merchant-initiated (subscription) |
| CPAY DEBIT | C2B | USSD push, or OTP if \`payer.otpMedium\` is set (then call \`POST /payments/:id/confirm-otp\`) |
| CPAY CREDIT, payee.phone | B2C | Wallet disbursement — optionally cross-network via \`payee.walletOperator\` |

**Response status lifecycle:** \`PENDING\` → \`PROCESSING\` → \`SUCCEEDED\` | \`FAILED\`

M-PESA C2B and B2C/B2B are asynchronous — the instruction returns \`PROCESSING\` and transitions to \`SUCCEEDED\` or \`FAILED\` via PSP callback. Subscribe to \`payment.succeeded\` / \`payment.failed\` webhooks.

iVeri CARD and M-PESA Direct Debit are synchronous — the final status is in the response.`,
  })
  @ApiResponse({
    status: 200,
    description: 'Payment instruction created and PSP execution initiated',
    schema: {
      example: {
        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        status: 'PROCESSING',
        direction: 'DEBIT',
        rail: 'MPESA',
        amount: '150.00',
        currency: 'LSL',
        payer: { phone: '26662227190', name: 'Mohau Ramakhula' },
        payee: { name: 'IthembaHealth' },
        sourceReference: 'BILL-2026-00123',
        description: 'Monthly health cover',
        idempotencyKey: 'merchant:bill-123-attempt-1',
        createdAt: '2026-06-29T10:00:00.000Z',
        executions: [{ id: 'uuid', attempt: 1, status: 'PENDING', pspRail: 'MPESA', pspReference: 'GLNK…' }],
      },
    },
  })
  @ApiResponse({ status: 409, description: 'Duplicate idempotency key with different parameters' })
  @ApiResponse({ status: 422, description: 'No active PSP config for the requested rail, or rail does not support the requested transaction type' })
  @ApiResponse({ status: 401, description: 'Invalid or missing API key' })
  submit(
    @Body() dto: CreatePaymentDto,
    @ApiClient() client: ApiClientContext,
  ) {
    return this.paymentsService.submit(dto, client);
  }

  @Post(':id/confirm-otp')
  @ApiOperation({
    summary: 'Confirm an OTP-collected payment (C-Pay)',
    description: `Second step of a C-Pay OTP collection. Only applies when the original \`POST /payments\` call used \`payer.otpMedium\` (sms/email/ussd) and returned \`PROCESSING\`.

Once the customer reads back the OTP they received, submit it here to complete the charge. The response is the final \`SUCCEEDED\`/\`FAILED\` payment instruction.`,
  })
  @ApiParam({ name: 'id', description: 'Payment instruction UUID' })
  @ApiResponse({ status: 200, description: 'Final payment status after OTP verification' })
  @ApiResponse({ status: 422, description: 'Payment not awaiting OTP confirmation, or rail does not support OTP confirmation' })
  confirmOtp(
    @Param('id') id: string,
    @Body() dto: ConfirmOtpDto,
    @ApiClient() client: ApiClientContext,
  ) {
    return this.paymentsService.confirmOtp(id, dto.otp, client.merchantId);
  }

  @Get()
  @ApiOperation({
    summary: 'List payment instructions',
    description: `Returns a paginated list of payment instructions for the calling merchant.

**Filters:** All query parameters are optional and combinable.

**CSV export:** Set \`format=csv\` to receive a plain-text CSV for reconciliation. The response \`Content-Type\` will be \`text/csv\` and triggers a file download.`,
  })
  @ApiQuery({ name: 'status', required: false, enum: ['PENDING','PROCESSING','SUCCEEDED','FAILED','CANCELLED'] })
  @ApiQuery({ name: 'rail', required: false, enum: ['CARD','MPESA','ECOCASH','EFT','CPAY','PAYSLIP'] })
  @ApiQuery({ name: 'from', required: false, description: 'ISO 8601 start date (inclusive), e.g. 2026-06-01T00:00:00Z' })
  @ApiQuery({ name: 'to', required: false, description: 'ISO 8601 end date (inclusive), e.g. 2026-06-30T23:59:59Z' })
  @ApiQuery({ name: 'limit', required: false, description: 'Max results (default 50, max 200)' })
  @ApiQuery({ name: 'offset', required: false, description: 'Pagination offset (default 0)' })
  @ApiQuery({ name: 'format', required: false, enum: ['json','csv'], description: 'Response format. Use csv for reconciliation export.' })
  @ApiResponse({ status: 200, description: 'Array of payment instructions (JSON) or CSV text for download' })
  async list(
    @Query() query: ListPaymentsQueryDto,
    @ApiClient() client: ApiClientContext,
    @Res({ passthrough: true }) res: Response,
  ) {
    const payments = await this.paymentsService.findAll(client.merchantId, {
      status: query.status,
      from: query.from,
      to: query.to,
      rail: query.rail,
      limit: query.limit ? Number(query.limit) : 50,
      offset: query.offset ? Number(query.offset) : 0,
    });

    if (query.format === 'csv') {
      const csv = toCsv(
        ['id', 'direction', 'rail', 'status', 'amountMinor', 'currency', 'sourceReference', 'description', 'createdAt'],
        payments.map(p => [
          p.id,
          p.direction,
          p.rail,
          p.status,
          Math.round(Number(p.amount) * 100),
          p.currency,
          p.sourceReference,
          p.description,
          p.createdAt,
        ]),
      );
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="payments-${Date.now()}.csv"`);
      return csv;
    }

    return payments;
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a payment instruction',
    description: 'Returns the payment instruction and its latest execution attempt. Scoped to the calling merchant.',
  })
  @ApiParam({ name: 'id', description: 'Payment instruction UUID' })
  @ApiResponse({
    status: 200,
    description: 'Payment instruction with all execution attempts and splits',
    schema: {
      example: {
        id: 'uuid', status: 'SUCCEEDED', direction: 'DEBIT', rail: 'MPESA',
        amount: '150.00', currency: 'LSL',
        executions: [{ attempt: 1, status: 'SUCCESS', pspReference: 'TXN123456', completedAt: '2026-06-29T10:00:10.000Z' }],
        splits: [],
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Payment not found or belongs to a different merchant' })
  findOne(
    @Param('id') id: string,
    @ApiClient() client: ApiClientContext,
  ) {
    return this.paymentsService.findOne(id, client.merchantId);
  }

  @Post(':id/refund')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refund a payment',
    description: `Issues a refund (CREDIT) against a previously SUCCEEDED payment.

**Supported rails:**
- \`CARD\` — Full iVeri credit against the original \`TransactionIndex\`. Synchronous result.
- \`MPESA\` / \`ECOCASH\` — Mobile money reversals are on the roadmap; currently returns an error.

**Partial refunds:** Supply \`amountMinor\` to refund less than the full amount. If omitted the full original amount is refunded.

**One refund per payment:** Only one refund is permitted per original payment instruction. Contact support for exceptional cases.

On success a \`payment.refunded\` webhook event is dispatched to all registered endpoints.`,
  })
  @ApiParam({ name: 'id', description: 'Original payment instruction UUID' })
  @ApiResponse({ status: 200, description: 'Refund instruction created and executed' })
  @ApiResponse({ status: 422, description: 'Payment not SUCCEEDED, amount exceeds original, or duplicate refund' })
  refund(
    @Param('id') id: string,
    @Body() dto: RefundPaymentDto,
    @ApiClient() client: ApiClientContext,
  ) {
    return this.paymentsService.refund(id, client.merchantId, dto.amountMinor, dto.reason);
  }
}

@ApiTags('Payments (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@Controller('admin/payments')
export class AdminPaymentsController implements OnModuleInit {
  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit() {
    this.approvals.registerExecutor(FourEyesActions.PAYMENTS_CANCEL, (p) => this.paymentsService.cancel(p['paymentId'] as string));
    this.approvals.registerExecutor(FourEyesActions.PAYMENTS_RETRY, (p) => this.paymentsService.retry(p['paymentId'] as string));
    // Refunds are submitted to the PSP by an operator after approval; the approval is the audit record.
    this.approvals.registerExecutor(FourEyesActions.PAYMENTS_REFUND, async (p) => ({
      approvedRefundFor: p['paymentId'],
      next: 'Submit the refund to the PSP and reconcile the payment.',
    }));
  }

  @Get()
  @RequirePermission(PermissionCodes.PAYMENTS_READ)
  @ApiOperation({ summary: 'List payments (admin)' })
  @ApiQuery({ name: 'merchantId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ['PENDING','PROCESSING','SUCCEEDED','FAILED','CANCELLED'] })
  @ApiQuery({ name: 'rail', required: false, enum: ['CARD','MPESA','ECOCASH','EFT','CPAY','PAYSLIP'] })
  @ApiQuery({ name: 'from', required: false, description: 'ISO 8601 start date' })
  @ApiQuery({ name: 'to', required: false, description: 'ISO 8601 end date' })
  @ApiQuery({ name: 'limit', required: false, description: 'Max results (default 100, max 500)' })
  @ApiQuery({ name: 'offset', required: false })
  findAll(
    @Req() req: { user: AuthUser },
    @Query('merchantId') merchantId?: string,
    @Query('status') status?: string,
    @Query('rail') rail?: string,
    @Query('from') from?: string,
    @Query('to') to?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
  ) {
    return this.paymentsService.findAllAdmin({
      merchantId: merchantScope(req.user, merchantId),
      status,
      rail,
      from,
      to,
      limit: limit ? Number(limit) : 100,
      offset: offset ? Number(offset) : 0,
    });
  }

  @Get('reconciliation')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.PAYMENTS_READ)
  @ApiOperation({ summary: 'List unresolved attempted payments, oldest first' })
  reconciliationQueue(@Query('limit') limit?: string, @Query('offset') offset?: string) {
    return this.paymentsService.reconciliationQueue(limit === undefined ? 100 : Number(limit), offset === undefined ? 0 : Number(offset));
  }

  @Post(':id/reconcile')
  @RequirePermission(PermissionCodes.PAYMENTS_RECONCILE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Query provider status without re-executing a payment' })
  async reconcile(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    await this.inScope(req.user, id);
    return this.paymentsService.reconcile(id, req.user.id);
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.PAYMENTS_READ)
  @ApiOperation({ summary: 'Get a payment (admin)' })
  async findOne(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    const payment = await this.inScope(req.user, id);
    // Readable detail: merchant name, and each attempt's provider code/message. Raw request
    // payloads stay server-side; responses are returned with secret-looking fields masked.
    const merchant = await this.paymentsService.merchantSummary(payment.merchantId);
    const executions = payment.executions.map(({ requestPayload: _omit, ...e }) => ({
      ...e,
      responsePayload: redactSecrets(e.responsePayload),
      outcome: providerOutcome(e.responsePayload),
    }));
    const last = executions[executions.length - 1];
    return {
      ...payment,
      merchant,
      executions,
      failureReason: payment.eventFailureReason ?? (payment.status === 'FAILED' ? last?.outcome.message : undefined) ?? null,
      providerCode: last?.outcome.code ?? null,
    };
  }

  /** Loads the payment and 404s if its merchant is outside the caller's scope. */
  private async inScope(user: AuthUser, id: string) {
    const payment = await this.paymentsService.findOneAdmin(id);
    assertMerchantAccess(user, payment.merchantId);
    return payment;
  }

  @Post(':id/cancel')
  @RequirePermission(PermissionCodes.PAYMENTS_CANCEL)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel a payment (second approver when the role requires it)' })
  async cancel(@Param('id') id: string, @Body() dto: AdminPaymentActionDto, @Req() req: { user: AuthUser }) {
    await this.inScope(req.user, id);
    return this.approvals.gate(
      req.user,
      {
        action: FourEyesActions.PAYMENTS_CANCEL,
        resourceType: 'PaymentInstruction',
        resourceId: id,
        payload: { paymentId: id, reason: dto.reason },
        requesterNotes: dto.reason,
      },
      { rolePermission: PermissionCodes.PAYMENTS_CANCEL },
    );
  }

  @Post(':id/refund')
  @RequirePermission(PermissionCodes.PAYMENTS_REFUND)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request a refund — always needs a second approver' })
  async refund(@Param('id') id: string, @Body() dto: AdminPaymentActionDto, @Req() req: { user: AuthUser }) {
    await this.inScope(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.PAYMENTS_REFUND,
      resourceType: 'PaymentInstruction',
      resourceId: id,
      payload: { paymentId: id, reason: dto.reason },
      requesterNotes: dto.reason,
    });
  }

  @Post(':id/retry')
  @RequirePermission(PermissionCodes.PAYMENTS_RETRY)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Retry a payment — always needs a second approver' })
  async retry(@Param('id') id: string, @Body() dto: AdminPaymentActionDto, @Req() req: { user: AuthUser }) {
    await this.inScope(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.PAYMENTS_RETRY,
      resourceType: 'PaymentInstruction',
      resourceId: id,
      payload: { paymentId: id, reason: dto?.reason },
      requesterNotes: dto?.reason,
    });
  }

  @Post()
  @RequirePermission(PermissionCodes.PAYMENTS_CREATE)
  @ApiOperation({ summary: 'Admin-create a payment instruction' })
  adminCreate(@Body() dto: AdminCreatePaymentDto) {
    return this.paymentsService.adminCreate(dto);
  }
}

@ApiExcludeController()
@Controller('internal/collect/payments')
@UseGuards(CollectInternalKeyGuard)
export class InternalCollectPaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  create(@Body() dto: InternalCollectCreatePaymentDto) {
    return this.paymentsService.submitFromCollect(dto);
  }
}

@ApiExcludeController()
@Controller('psp')
export class PspCallbackController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('mpesa/callback')
  @HttpCode(HttpStatus.OK)
  mpesaCallback(@Body() body: unknown, @Headers('x-callback-merchant-id') merchant: string, @Headers('x-callback-key') key: string) {
    return this.paymentsService.handlePspCallback('MPESA', body, merchant, key);
  }

  @Post('ecocash/callback')
  @HttpCode(HttpStatus.OK)
  ecocashCallback(@Body() body: unknown, @Headers('x-callback-merchant-id') merchant: string, @Headers('x-callback-key') key: string) {
    return this.paymentsService.handlePspCallback('ECOCASH', body, merchant, key);
  }

  @Post('cpay/callback')
  @HttpCode(HttpStatus.OK)
  cpayCallback(@Body() body: unknown, @Headers('x-callback-merchant-id') merchant: string, @Headers('x-callback-key') key: string) {
    return this.paymentsService.handlePspCallback('CPAY', body, merchant, key);
  }
}
