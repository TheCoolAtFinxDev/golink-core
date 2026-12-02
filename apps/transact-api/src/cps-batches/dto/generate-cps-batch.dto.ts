import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class GenerateCpsBatchDto {
  @ApiProperty({ description: 'Merchant whose queued EFT items go into the file' })
  @IsString() @IsNotEmpty()
  merchantId!: string;

  @ApiPropertyOptional({ description: 'Action date (YYYY-MM-DD or YYYYMMDD). Defaults to today. Items scheduled on or before it are included.', example: '2026-11-09' })
  @IsOptional() @Matches(/^\d{4}-?\d{2}-?\d{2}$/)
  actionDate?: string;

  @ApiPropertyOptional({ description: 'Upload to SPEG after generating (default true). Only allowed when actionDate is today.', default: true })
  @IsOptional() @IsBoolean()
  upload?: boolean;

  @ApiPropertyOptional({
    description: 'Release items even if they duplicate another item in the file or one sent in the last 14 days (same type, branch, account, amount, reference). Use only for genuine repeat payments.',
    default: false,
  })
  @IsOptional() @IsBoolean()
  allowDuplicates?: boolean;
}

export class DiscardCpsBatchDto {
  @ApiPropertyOptional({ example: 'Nedbank asked for a regenerate — dates clash' })
  @IsOptional() @IsString() @MaxLength(500)
  reason?: string;
}
