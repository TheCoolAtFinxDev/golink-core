import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNumber, IsOptional, IsString, Max, Min, ValidateIf } from 'class-validator';

export class DecideKycCaseDto {
  @ApiProperty({
    enum: ['APPROVE', 'REJECT', 'MANUAL_REVIEW'],
    description: 'APPROVE is refused while any MANDATORY_BLOCKING document is not VERIFIED',
  })
  @IsIn(['APPROVE', 'REJECT', 'MANUAL_REVIEW'])
  decision!: 'APPROVE' | 'REJECT' | 'MANUAL_REVIEW';

  @ApiPropertyOptional({ description: 'Required when rejecting' })
  @ValidateIf((o: DecideKycCaseDto) => o.decision === 'REJECT' || o.reason !== undefined)
  @IsString()
  reason?: string;

  @ApiPropertyOptional({ minimum: 0, maximum: 100 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  riskScore?: number;
}

export class ChangeTierDto {
  @ApiProperty({ example: 'TIER_2' })
  @IsString()
  tierCode!: string;
}
