import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { KybEntityType, KycDocumentType, RequirementLevel } from '../../../generated/prisma';

export class UpsertDocumentRequirementDto {
  @ApiProperty({ enum: KybEntityType })
  @IsEnum(KybEntityType)
  entityType!: KybEntityType;

  @ApiProperty({ enum: KycDocumentType })
  @IsEnum(KycDocumentType)
  documentType!: KycDocumentType;

  @ApiProperty({
    example: 'Valid Passport of individual (identity with passport size photo)',
  })
  @IsString()
  label!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: RequirementLevel,
    default: RequirementLevel.MANDATORY_BLOCKING,
    description: 'Default level — applies to cases with no tier, and to tiers without their own override',
  })
  @IsOptional()
  @IsEnum(RequirementLevel)
  level?: RequirementLevel;
}

export class SetTierLevelDto {
  @ApiProperty({ enum: RequirementLevel })
  @IsEnum(RequirementLevel)
  level!: RequirementLevel;
}
