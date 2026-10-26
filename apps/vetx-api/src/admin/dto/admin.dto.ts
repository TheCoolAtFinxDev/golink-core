import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { VetxClientType } from '../../../generated/prisma';

export class CreateVetxClientDto {
  @ApiProperty({ example: 'Acme Bank Ltd' })
  @IsString() name!: string;

  @ApiPropertyOptional({ enum: VetxClientType, default: VetxClientType.EXTERNAL })
  @IsOptional() @IsEnum(VetxClientType) type?: VetxClientType;
}
