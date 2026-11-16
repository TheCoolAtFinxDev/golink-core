import { Body, Controller, Get, HttpCode, Post, Req, UseGuards, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PermissionCodes } from '../auth/permissions.constants';
import { MerchantAuthUser } from '../auth/auth.types';
import { MerchantAuthService } from './merchant-auth.service';
import { MerchantJwtGuard } from './merchant-jwt.guard';
import { AcceptInviteDto, InviteMerchantUserDto, OidcCallbackDto, AuthorizeUrlQueryDto } from './dto/merchant-auth.dto';

@ApiTags('Merchant Portal Auth')
@Controller('merchant-auth')
export class MerchantAuthController {
  constructor(private readonly merchantAuth: MerchantAuthService) {}

  @Post('invite')
  @UseGuards(AdminJwtGuard, PermissionGuard)
  @RequirePermission(PermissionCodes.MERCHANTS_PORTAL_USER_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Invite a merchant portal user',
    description: 'Staff-only. Grants a merchant self-service portal account to an email address — that person then signs in with Golink Identity (WSO2). Returns a one-time invite link — no mailer is wired up yet, so deliver it to the merchant manually.',
  })
  invite(@Body() dto: InviteMerchantUserDto) {
    return this.merchantAuth.invite(dto);
  }

  @Post('accept-invite')
  @HttpCode(200)
  @ApiOperation({ summary: 'Accept a merchant portal invite', description: 'Activates the account. The merchant then signs in via GET /merchant-auth/oidc/authorize-url.' })
  acceptInvite(@Body() dto: AcceptInviteDto) {
    return this.merchantAuth.acceptInvite(dto.token);
  }

  @Get('oidc/authorize-url')
  @ApiOperation({
    summary: 'Get the Golink Identity sign-in URL',
    description:
      'The browser first generates a PKCE code_verifier and a nonce and keeps both (e.g. sessionStorage), then passes ' +
      'codeChallenge = base64url(SHA-256(code_verifier)) and the nonce here and redirects to the returned URL. ' +
      'Both are bound into the signed state, so a sign-in can only be completed by the browser that started it.',
  })
  getAuthorizeUrl(@Query() query: AuthorizeUrlQueryDto) {
    return this.merchantAuth.getAuthorizeUrl(query.codeChallenge, query.nonce);
  }

  @Post('oidc/callback')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Complete Golink Identity sign-in',
    description: 'Exchanges the authorization code from the OIDC redirect for a Golink Transact session token. The email in the WSO2 id_token must match an ACTIVE merchant portal account.',
  })
  @ApiResponse({ status: 401, description: 'No matching active account, or code/state exchange failed' })
  oidcCallback(@Body() dto: OidcCallbackDto) {
    return this.merchantAuth.handleOidcCallback(dto.code, dto.state, dto.codeVerifier);
  }

  @Get('me')
  @UseGuards(MerchantJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current merchant portal user' })
  me(@Req() req: { user: MerchantAuthUser }) {
    return this.merchantAuth.getMe(req.user.id);
  }
}
