import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, Matches } from 'class-validator';
import { MerchantUserRole } from '../../../generated/prisma';

// RFC 7636 unreserved characters; also used for the nonce.
const PKCE_VALUE = /^[A-Za-z0-9\-._~]{43,128}$/;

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

  @ApiProperty({ description: 'PKCE code_verifier the browser generated before requesting the authorize URL' })
  @Matches(PKCE_VALUE, { message: 'codeVerifier must be 43-128 characters of [A-Za-z0-9-._~]' })
  codeVerifier!: string;
}

export class AuthorizeUrlQueryDto {
  @ApiProperty({ description: 'base64url(SHA-256(code_verifier)) — PKCE S256 challenge' })
  @Matches(PKCE_VALUE, { message: 'codeChallenge must be a base64url S256 challenge' })
  codeChallenge!: string;

  @ApiProperty({ description: 'Random value the browser keeps; echoed in the id_token and checked on callback' })
  @Matches(PKCE_VALUE, { message: 'nonce must be 43-128 characters of [A-Za-z0-9-._~]' })
  nonce!: string;
}
