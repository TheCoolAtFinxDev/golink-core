import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateMandateDto {
  @ApiProperty({
    description: 'Customer M-PESA phone number in international format (266XXXXXXXX for Lesotho).',
    example: '26662227190',
  })
  @IsNotEmpty() @IsString()
  customerPhone!: string;

  @ApiProperty({
    description: `Your mandate reference — alphanumeric only, max 32 chars.
Non-alphanumeric characters are stripped automatically. This reference appears in the USSD consent
prompt shown to the customer and must be passed back in Direct Debit Payment calls.`,
    example: 'ITHEMBA2026001',
    maxLength: 32,
  })
  @IsNotEmpty() @IsString()
  reference!: string;

  @ApiProperty({
    description: 'Confirm the customer has agreed to your terms and conditions. Must be \`true\`.',
    example: true,
  })
  @IsBoolean()
  agreedTC!: boolean;

  @ApiPropertyOptional({
    description: `Collection frequency code:
| Code | Meaning |
|------|---------|
| \`01\` | Once-off |
| \`02\` | Daily |
| \`03\` | Weekly |
| \`04\` | Monthly |
| \`05\` | Quarterly |
| \`06\` | Half-yearly |
| \`07\` | Yearly |
| \`08\` | On-demand |`,
    enum: ['01', '02', '03', '04', '05', '06', '07', '08'],
    example: '04',
  })
  @IsOptional() @IsEnum(['01', '02', '03', '04', '05', '06', '07', '08'])
  frequency?: string;

  @ApiPropertyOptional({
    description: 'Date of first payment — YYYYMMDD format.',
    example: '20260701',
    pattern: '^\\d{8}$',
  })
  @IsOptional() @IsString() @Matches(/^\d{8}$/)
  firstPaymentDate?: string;

  @ApiPropertyOptional({
    description: 'Earliest day-of-month the payment may be taken (DD). Pair with endRangeOfDays to define a collection window.',
    example: '01',
    pattern: '^\\d{2}$',
  })
  @IsOptional() @IsString() @Matches(/^\d{2}$/)
  startRangeOfDays?: string;

  @ApiPropertyOptional({
    description: 'Latest day-of-month the payment may be taken (DD).',
    example: '05',
    pattern: '^\\d{2}$',
  })
  @IsOptional() @IsString() @Matches(/^\d{2}$/)
  endRangeOfDays?: string;

  @ApiPropertyOptional({
    description: 'Mandate expiry date — YYYYMMDD format. M-PESA rejects charges made after this date.',
    example: '20271231',
    pattern: '^\\d{8}$',
  })
  @IsOptional() @IsString() @Matches(/^\d{8}$/)
  expiryDate?: string;

  @ApiPropertyOptional({
    description: 'Your internal customer identifier. Stored locally for reconciliation — not sent to M-PESA.',
    example: 'cust-abc-123',
  })
  @IsOptional() @IsString()
  customerId?: string;
}
