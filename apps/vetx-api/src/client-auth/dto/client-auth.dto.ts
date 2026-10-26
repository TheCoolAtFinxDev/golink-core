import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { VetxUserRole } from '../../../generated/prisma';

export class InviteClientUserDto {
  @ApiProperty({ example: 'owner@acmebank.co.ls' })
  @IsEmail() email!: string;

  @ApiProperty({ example: 'Jane Doe' })
  @IsString() name!: string;

  @ApiPropertyOptional({ enum: VetxUserRole, default: VetxUserRole.VIEWER })
  @IsOptional() @IsEnum(VetxUserRole) role?: VetxUserRole;
}

export class AcceptInviteDto {
  @ApiProperty() @IsString() token!: string;
}

export class OidcCallbackDto {
  @ApiProperty({ description: 'Authorization code returned by Golink Identity' })
  @IsString() code!: string;

  @ApiProperty({ description: 'State value returned unchanged from the authorize redirect' })
  @IsString() state!: string;
}
