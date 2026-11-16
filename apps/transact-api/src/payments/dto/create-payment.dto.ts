import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  IsNotEmpty,
  Matches,
  Min,
  ValidateNested,
  IsArray,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum DirectionDto {
  DEBIT = 'DEBIT',
  CREDIT = 'CREDIT',
}

export enum RailDto {
  CARD = 'CARD',
  MPESA = 'MPESA',
  ECOCASH = 'ECOCASH',
  EFT = 'EFT',
  CPAY = 'CPAY',
  PAYSLIP = 'PAYSLIP',
}

export class ThreeDsDataDto {
  @ApiPropertyOptional({ example: '05' }) @IsString() @IsOptional() eci?: string;
  @ApiPropertyOptional({ example: 'AAAAAAAAAAA=' }) @IsString() @IsOptional() cavv?: string;
  @ApiPropertyOptional() @IsString() @IsOptional() transactionId?: string;
  @ApiPropertyOptional() @IsString() @IsOptional() authenticationId?: string;
  @ApiPropertyOptional({ example: '2.1.0' }) @IsString() @IsOptional() protocolVersion?: string;
  @ApiPropertyOptional() @IsString() @IsOptional() electronicCommerceIndicator?: string;
}

export class CardDataDto {
  @ApiProperty({ description: 'Primary account number (PAN)', example: '4111111111111111' })
  @IsString() pan!: string;

  @ApiProperty({ description: 'Expiry in MMYY format', example: '1226' })
  @IsString() expiryMMYY!: string;

  @ApiPropertyOptional({ description: '3DS authentication data', type: ThreeDsDataDto })
  @IsOptional() @ValidateNested() @Type(() => ThreeDsDataDto) threeDs?: ThreeDsDataDto;
}

export class PaymentSplitDto {
  @ApiProperty({ description: 'Merchant UUID to receive this portion of the payment' })
  @IsString() @IsNotEmpty()
  merchantId!: string;

  @ApiProperty({ description: 'Amount in minor units. All splits must sum to payment amountMinor.', minimum: 1 })
  @IsInt() @Min(1)
  amountMinor!: number;

  @ApiPropertyOptional({ description: 'Label for this split, e.g. "Operator share" or "Platform fee"' })
  @IsOptional() @IsString()
  description?: string;
}

export class CreatePaymentDto {
  @ApiProperty({
    enum: DirectionDto,
    description: 'DEBIT = collect money from payer, CREDIT = send money to payee',
    example: 'DEBIT',
  })
  @IsEnum(DirectionDto)
  direction!: DirectionDto;

  @ApiProperty({
    enum: RailDto,
    description: 'Payment rail to use',
    example: 'MPESA',
  })
  @IsEnum(RailDto)
  rail!: RailDto;

  @ApiProperty({
    description: 'Unique key — same key returns current payment state without re-executing; changed business intent returns 409',
    example: 'bill-123-attempt-1',
  })
  @IsString() @IsNotEmpty()
  idempotencyKey!: string;

  @ApiProperty({
    description: 'Amount in minor units (cents/lisente). LSL 10.00 = 1000',
    example: 1000,
    minimum: 1,
  })
  @IsInt()
  @Min(1)
  amountMinor!: number;

  @ApiProperty({
    description: '3-letter ISO 4217 currency code',
    example: 'LSL',
  })
  @IsString()
  @Matches(/^[A-Z]{3}$/, { message: 'currency must be a 3-letter ISO code' })
  currency!: string;

  @ApiProperty({
    description: `Who is paying. Required fields vary by rail and direction — see the API overview for full table.

**MPESA C2B (DEBIT):** \`{ "phone": "26662227190", "name": "Customer Name" }\`
**MPESA Direct Debit:** \`{}\` — identity is held in the mandate (use \`storedPaymentMethodId\`)
**MPESA B2C/B2B (CREDIT):** \`{ "name": "Merchant Name" }\`
**ECOCASH (DEBIT):** \`{ "phone": "26361234567", "name": "Customer Name" }\`
**CPAY (DEBIT, USSD push):** \`{ "phone": "26650123456", "name": "Customer Name" }\`
**CPAY (DEBIT, OTP):** \`{ "phone": "26650123456", "name": "Customer Name", "otpMedium": "sms" }\` — then \`POST /payments/:id/confirm-otp\`
**CARD (DEBIT):** \`{ "name": "Cardholder Name", "email": "card@example.com" }\``,
    example: { name: 'Mohau Ramakhula', phone: '26662227190' },
  })
  @IsObject()
  payer!: Record<string, unknown>;

  @ApiPropertyOptional({
    description: `Who is being paid.

**DEBIT (collections):** Omit — the gateway automatically sets this to your registered merchant name. Any value supplied is ignored.

**CREDIT (disbursements) — required:**
- MPESA B2C (phone wallet): \`{ "phone": "26662227190", "name": "Customer Name" }\`
- MPESA B2B (shortcode): \`{ "shortCode": "200200", "name": "Provider Name" }\`
- CPAY B2C (wallet, optionally cross-network): \`{ "phone": "26662227190", "name": "Customer Name", "walletOperator": "mpesa" }\` — omit \`walletOperator\` for C-Pay's own wallet, or set \`mpesa\`/\`ecocash\`/\`mywallet\`/\`khetsi\`
- EFT: \`{ "name": "Employee", "accountNumber": "123456789", "bankCode": "NEDZ" }\``,
    example: { phone: '26662227190', name: 'Mohau Ramakhula' },
  })
  @IsObject() @IsOptional()
  payee?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: 'Your internal reference for this payment (bill ID, order number, etc.)',
    example: 'BILL-2026-00123',
  })
  @IsString() @IsOptional()
  sourceReference?: string;

  @ApiPropertyOptional({
    description: 'Human-readable description shown to payer',
    example: 'Electricity bill payment',
  })
  @IsString() @IsOptional()
  description?: string;

  @ApiPropertyOptional({
    description: 'Arbitrary key-value metadata stored with the payment',
    example: { billId: 'abc123', customerId: 'cust-456' },
  })
  @IsObject() @IsOptional()
  metadata?: Record<string, unknown>;

  @ApiPropertyOptional({
    description: `UUID of a stored payment method — enables repeat or mandate-based charges without re-entering credentials.

**CARD (MIT):** Pass the \`transactionIndex\` stored from a previous CIT card payment.
**MPESA Direct Debit:** Pass the mandate \`id\` returned from \`POST /mandates\`.
When set, the gateway routes to the appropriate silent-charge flow automatically.`,
    example: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  })
  @IsString() @IsOptional()
  storedPaymentMethodId?: string;

  @ApiPropertyOptional({
    description: 'Subscription ID if this payment is part of a recurring schedule',
  })
  @IsString() @IsOptional()
  subscriptionId?: string;

  @ApiPropertyOptional({
    description: `**EFT (Nedbank CPS) only.** Business date the item should be submitted to Nedbank, as YYYY-MM-DD or YYYYMMDD.
EFT payments are queued and grouped into one CPS file per merchant, generated by the scheduled run or "Generate now".
Nedbank only accepts an action date of the day the file is sent, so the item goes out in the first file generated on or after this date. Defaults to today.`,
    example: '2026-11-10',
  })
  @IsOptional() @Matches(/^\d{4}-?\d{2}-?\d{2}$/, { message: 'scheduledDate must be YYYY-MM-DD or YYYYMMDD' })
  scheduledDate?: string;

  @ApiPropertyOptional({
    description: 'Card data for CARD rail (omit for mobile money rails)',
    type: CardDataDto,
  })
  @IsOptional() @ValidateNested() @Type(() => CardDataDto)
  cardData?: CardDataDto;

  @ApiPropertyOptional({
    description: `Optional marketplace split. Divide the collected amount across multiple merchants.
Amounts must sum exactly to amountMinor. Omit to settle the full amount to the calling merchant.
On success, Golink creates a CREDIT instruction (status: PENDING) for each split recipient — these
are settled to the recipient's wallet/account in a later payout run.`,
    type: [PaymentSplitDto],
  })
  @IsOptional() @IsArray() @ValidateNested({ each: true }) @Type(() => PaymentSplitDto)
  splits?: PaymentSplitDto[];
}

export class PspCallbackDto {
  @IsArray()
  @IsString({ each: true })
  data!: string[];
}
