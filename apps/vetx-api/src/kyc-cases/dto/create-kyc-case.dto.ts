import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { KybEntityType, KycSubjectType, KycVerificationType } from '../../../generated/prisma';

export class CreateKycCaseDto {
  @ApiProperty({ enum: KycSubjectType })
  @IsEnum(KycSubjectType)
  subjectType!: KycSubjectType;

  @ApiPropertyOptional({
    enum: KybEntityType,
    description: 'Required when subjectType is BUSINESS — selects which document checklist to attach',
  })
  @IsOptional()
  @IsEnum(KybEntityType)
  kybEntityType?: KybEntityType;

  @ApiProperty({ enum: KycVerificationType })
  @IsEnum(KycVerificationType)
  verificationType!: KycVerificationType;

  @ApiProperty({
    description: 'Free-form subject details (name, DOB, ID number, etc). Shape is caller-defined.',
    example: { firstName: 'Thabo', lastName: 'Mokoena', idNumber: '900101...' },
  })
  @IsObject()
  subject!: Record<string, unknown>;

  @ApiPropertyOptional({
    description:
      "Code of one of the caller's verification tiers — selects per-tier requirement levels. Omit to use defaults.",
    example: 'TIER_1',
  })
  @IsOptional()
  @IsString()
  tierCode?: string;

  @ApiPropertyOptional({
    description: "Caller's own reference for this subject",
  })
  @IsOptional()
  @IsString()
  externalRef?: string;

  @ApiPropertyOptional({ default: 'BALLERINE' })
  @IsOptional()
  @IsString()
  provider?: string;
}
