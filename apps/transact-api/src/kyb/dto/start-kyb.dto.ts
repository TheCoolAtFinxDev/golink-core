import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsObject, IsOptional, IsString, MinLength } from 'class-validator';

const BUSINESS_ENTITY_TYPES = ['SOLE_TRADER', 'COMPANY', 'TRUST', 'PARTNERSHIP'] as const;

export class StartKybDto {
  @ApiProperty({ enum: BUSINESS_ENTITY_TYPES, description: 'Selects the document checklist VetX attaches' })
  @IsIn(BUSINESS_ENTITY_TYPES)
  entityType!: (typeof BUSINESS_ENTITY_TYPES)[number];

  @ApiPropertyOptional({ example: 'TIER_1', description: "One of Transact's verification tiers in VetX" })
  @IsOptional()
  @IsString()
  tierCode?: string;

  @ApiProperty({ example: 'Acme Trading (Pty) Ltd' })
  @IsString()
  @MinLength(2)
  registeredName!: string;

  @ApiPropertyOptional() @IsOptional() @IsString() tradingName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() registrationNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() taxNumber?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() address?: string;
  @ApiPropertyOptional() @IsOptional() @IsEmail() contactEmail?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() contactPhone?: string;

  @ApiPropertyOptional({ description: 'Anything else worth recording on the VetX subject (directors, trustees, etc)' })
  @IsOptional()
  @IsObject()
  additional?: Record<string, unknown>;
}

export class SubmitKybDocumentDto {
  @ApiProperty({ description: 'Pointer to the stored file (URL, storage key) — VetX does not store files' })
  @IsString()
  fileRef!: string;

  @ApiPropertyOptional() @IsOptional() @IsString() notes?: string;
}
