import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';
import { KybEntityType, KycDocumentType } from '../../../generated/prisma';

export class UpsertDocumentRequirementDto {
  @ApiProperty({ enum: KybEntityType })
  @IsEnum(KybEntityType)
  entityType!: KybEntityType;

  @ApiProperty({ enum: KycDocumentType })
  @IsEnum(KycDocumentType)
  documentType!: KycDocumentType;

  @ApiProperty({ example: 'Valid Passport of individual (identity with passport size photo)' })
  @IsString()
  label!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isMandatory?: boolean;
}
