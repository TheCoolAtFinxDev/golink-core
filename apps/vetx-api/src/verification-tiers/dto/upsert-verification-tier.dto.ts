import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Matches, Min } from 'class-validator';

export class UpsertVerificationTierDto {
  @ApiProperty({
    example: 'TIER_1',
    description: 'Client-chosen identifier, used as tierCode on cases',
  })
  @Matches(/^[A-Z0-9_]{1,32}$/, {
    message: 'code must be 1-32 chars of A-Z, 0-9, _',
  })
  code!: string;

  @ApiProperty({ example: 'Basic' })
  @IsString()
  name!: string;

  @ApiProperty({
    example: 1,
    description: 'Ordering — higher rank means a higher tier. Unique per client.',
  })
  @IsInt()
  @Min(0)
  rank!: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;
}
