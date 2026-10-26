import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { KybEntityType, KycSubjectType, KycVerificationType } from '../../../generated/prisma';

export class CreateKycCaseDto {
  @ApiProperty({ enum: KycSubjectType })
  @IsEnum(KycSubjectType)
  subjectType!: KycSubjectType;

  @ApiPropertyOptional({
    enum: KybEntityType,
    description:
      'Selects which document checklist to attach. Defaults to INDIVIDUAL for INDIVIDUAL subjects; ' +
      'for BUSINESS subjects pass the business type (omit for no checklist).',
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
