import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString } from 'class-validator';
import { MerchantUserRole } from '../../../generated/prisma';

export class InviteMerchantUserDto {
  @ApiProperty({ description: 'Merchant this portal user belongs to', example: 'merchant-id' })
  @IsString() merchantId!: string;

  @ApiProperty({ example: 'owner@merchant.co.ls' })
  @IsEmail() email!: string;

  @ApiProperty({ example: 'Jane Merchant' })
  @IsString() name!: string;

  @ApiPropertyOptional({ enum: MerchantUserRole, default: MerchantUserRole.VIEWER })
  @IsOptional() @IsEnum(MerchantUserRole) role?: MerchantUserRole;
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
