import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { ApiClient } from '../auth/api-key-context.decorator';
import type { ApiClientContext } from '../auth/api-key.guard';
import { MandatesService } from './mandates.service';
import { CreateMandateDto } from './dto/create-mandate.dto';

@ApiTags('Mandates')
@ApiSecurity('ApiKey')
@Controller('mandates')
@UseGuards(ApiKeyGuard)
export class MandatesController {
  constructor(private readonly mandatesService: MandatesService) {}

  @Get('beneficiary')
  @ApiOperation({
    summary: 'Look up customer name by phone number',
    description: `Queries Vodacom to retrieve the registered M-PESA name for a phone number.

**Use before creating a mandate** to confirm you have the right customer. The name is shown in the USSD consent prompt, so verifying it first reduces the chance of charging the wrong person.

This call does not affect any transaction or create any record — it is a pure lookup.`,
  })
  @ApiQuery({ name: 'phone', description: 'Customer phone number in 266XXXXXXXX or E.164 format', example: '26662227190', required: true })
  @ApiResponse({
    status: 200,
    description: 'Name lookup result',
    schema: { example: { found: true, firstName: 'Mohau', lastName: 'Ramakhula' } },
  })
  @ApiResponse({ status: 422, description: 'No active M-PESA config for this merchant' })
  queryBeneficiary(
    @Query('phone') phone: string,
    @ApiClient() client: ApiClientContext,
  ) {
    return this.mandatesService.queryBeneficiary(client.merchantId, phone);
  }

  @Post()
  @ApiOperation({
    summary: 'Create a Direct Debit mandate',
    description: `Sends a USSD consent request to the customer's M-PESA handset. The customer sees your \`reference\` in the prompt and must approve.

On approval, Vodacom creates a mandate (MandateID + MsisdnToken) and returns it synchronously. These are stored as a \`StoredPaymentMethod\` of kind \`MPESA_MANDATE\`.

**The returned \`id\`** is used as \`storedPaymentMethodId\` in subsequent \`POST /payments\` calls to charge the customer silently (no further USSD interaction).

**Flow:**
1. *(Optional)* \`GET /mandates/beneficiary?phone=…\` — confirm the customer name
2. \`POST /mandates\` — send USSD consent, get mandate \`id\` back
3. \`GET /mandates/:id/check\` — verify mandate is Active before each charge
4. \`POST /payments\` with \`storedPaymentMethodId\` = mandate \`id\``,
  })
  @ApiResponse({
    status: 201,
    description: 'Mandate created and stored',
    schema: {
      example: {
        id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
        mandateId: '15045',
        msisdnToken: 'cvgwUBZ3lAO9ivwhWAFeng==',
        reference: 'ITHEMBA2026001',
        customerPhone: '26662227190',
        frequency: '04',
        expiryDate: '20271231',
        createdAt: '2026-06-29T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'M-PESA rejected the mandate (customer declined, invalid phone, etc.)' })
  @ApiResponse({ status: 422, description: 'No active M-PESA config for this merchant' })
  create(@Body() dto: CreateMandateDto, @ApiClient() client: ApiClientContext) {
    return this.mandatesService.create(client.merchantId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List active mandates',
    description: 'Returns all active Direct Debit mandates for this merchant, ordered newest first.',
  })
  @ApiResponse({
    status: 200,
    description: 'Array of mandate records',
    schema: {
      example: [{
        id: 'uuid',
        mandateId: '15045',
        mandateReference: 'ITHEMBA2026001',
        mobileNumber: '26662227190',
        customerId: 'cust-abc-123',
        isActive: true,
        createdAt: '2026-06-29T10:00:00.000Z',
      }],
    },
  })
  findAll(@ApiClient() client: ApiClientContext) {
    return this.mandatesService.findAll(client.merchantId);
  }

  @Get(':id/check')
  @ApiOperation({
    summary: 'Check mandate status',
    description: `Queries Vodacom for the current state of a mandate and (optionally) whether the customer has sufficient balance.

**Use before each Direct Debit Payment** in a batch run to skip customers who would fail:
- \`mandateStatus\` must be \`Active\`
- If \`amount\` is supplied, \`sufficientBalance\` must be \`true\`

This call is non-transactional — it does not charge the customer.

**Mandate statuses:** \`Active\`, \`Suspended\`, \`Expired\`, \`Cancelled\``,
  })
  @ApiParam({ name: 'id', description: 'StoredPaymentMethod UUID (mandate id from POST /mandates)' })
  @ApiQuery({ name: 'amount', description: 'Amount in major units (e.g. 150 for LSL 150.00) — if supplied, Vodacom checks whether the customer has sufficient balance', required: false, example: 150 })
  @ApiResponse({
    status: 200,
    description: 'Mandate and account status',
    schema: {
      example: {
        found: true,
        mandateStatus: 'Active',
        accountStatus: 'Active',
        sufficientBalance: true,
        frequency: '04',
        firstPaymentDate: '20260701',
        paymentDayFrom: '01',
        paymentDayTo: '05',
        expiryDate: '20271231',
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Mandate not found or inactive' })
  checkMandate(
    @Param('id') id: string,
    @Query('amount') amount: string | undefined,
    @ApiClient() client: ApiClientContext,
  ) {
    const balanceAmount = amount !== undefined ? Number(amount) : undefined;
    return this.mandatesService.checkMandate(client.merchantId, id, balanceAmount);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel a mandate',
    description: `Cancels the mandate on Vodacom's platform and marks it inactive locally.

After cancellation, any subsequent Direct Debit Payment attempts using this mandate will be rejected by Vodacom. Subscriptions referencing this mandate should be cancelled separately.

If the mandate is already cancelled on Vodacom's side (e.g. the customer cancelled via the M-PESA USSD menu), this call still succeeds and marks the local record inactive.`,
  })
  @ApiParam({ name: 'id', description: 'StoredPaymentMethod UUID' })
  @ApiResponse({ status: 200, description: 'Mandate cancelled', schema: { example: { id: 'uuid', cancelled: true } } })
  @ApiResponse({ status: 400, description: 'M-PESA rejected the cancellation' })
  @ApiResponse({ status: 404, description: 'Mandate not found' })
  cancel(@Param('id') id: string, @ApiClient() client: ApiClientContext) {
    return this.mandatesService.cancel(client.merchantId, id);
  }
}
