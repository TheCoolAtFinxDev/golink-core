import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class InviteTeamMemberDto {
  @ApiProperty() @IsEmail() email!: string;
  @ApiProperty() @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @ApiPropertyOptional({ enum: ['ADMIN', 'VIEWER'], default: 'VIEWER' })
  @IsOptional()
  @IsIn(['ADMIN', 'VIEWER'])
  role?: 'ADMIN' | 'VIEWER';
}

export class UpdateTeamMemberDto {
  @ApiPropertyOptional({ enum: ['ADMIN', 'VIEWER'] }) @IsOptional() @IsIn(['ADMIN', 'VIEWER']) role?:
    | 'ADMIN'
    | 'VIEWER';
  @ApiPropertyOptional({ enum: ['ACTIVE', 'DISABLED'], description: 'DISABLED signs the member out immediately' })
  @IsOptional()
  @IsIn(['ACTIVE', 'DISABLED'])
  status?: 'ACTIVE' | 'DISABLED';
}
