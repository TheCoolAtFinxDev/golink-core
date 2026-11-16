import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsISO8601, IsOptional, IsString, MaxLength, Matches } from 'class-validator';

export const PAYMENT_STATUSES = ['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'CANCELLED'] as const;
export const PAYMENT_RAILS = ['CARD', 'MPESA', 'ECOCASH', 'EFT', 'CPAY', 'PAYSLIP'] as const;

export class MerchantPaymentsQueryDto {
  @ApiPropertyOptional({ enum: PAYMENT_STATUSES })
  @IsOptional()
  @IsIn(PAYMENT_STATUSES)
  status?: (typeof PAYMENT_STATUSES)[number];
  @ApiPropertyOptional({ enum: PAYMENT_RAILS })
  @IsOptional()
  @IsIn(PAYMENT_RAILS)
  rail?: (typeof PAYMENT_RAILS)[number];
  @ApiPropertyOptional({ enum: ['DEBIT', 'CREDIT'] }) @IsOptional() @IsIn(['DEBIT', 'CREDIT']) direction?:
    | 'DEBIT'
    | 'CREDIT';
  @ApiPropertyOptional({ description: 'ISO 8601, inclusive' }) @IsOptional() @IsISO8601() from?: string;
  @ApiPropertyOptional({ description: 'ISO 8601, inclusive' }) @IsOptional() @IsISO8601() to?: string;
  @ApiPropertyOptional({ description: 'Payment id, or part of your source reference' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;
  @ApiPropertyOptional() @IsOptional() @Matches(/^\d+$/) page?: string;
  @ApiPropertyOptional({ description: 'Max 100' }) @IsOptional() @Matches(/^\d+$/) pageSize?: string;
}

export class MerchantSummaryQueryDto {
  @ApiPropertyOptional({ description: 'ISO 8601, inclusive; defaults to 30 days ago' })
  @IsOptional()
  @IsISO8601()
  from?: string;
  @ApiPropertyOptional({ description: 'ISO 8601, inclusive; defaults to now' }) @IsOptional() @IsISO8601() to?: string;
}
