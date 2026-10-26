import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class SubmitDocumentDto {
  @ApiPropertyOptional({ description: 'Caller-supplied pointer to the stored file (URL, storage key, etc)' })
  @IsOptional()
  @IsString()
  fileRef?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
