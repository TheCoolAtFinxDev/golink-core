import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AUTH_RULE, RateLimit } from '../common/rate-limit';
import { ClientAuthUser } from './client-auth.types';
import { ClientAuthService } from './client-auth.service';
import { ClientJwtGuard } from './client-jwt.guard';
import { AcceptInviteDto, InviteClientUserDto, OidcCallbackDto } from './dto/client-auth.dto';
import { Audit } from '../audit/audit';

@ApiTags('Client Portal Auth')
@Controller('client-auth')
export class ClientAuthController {
  constructor(private readonly clientAuth: ClientAuthService) {}

  @Post('invite')
  @Audit('client.invite_user', 'client_user')
  @UseGuards(ClientJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Invite a teammate to your VetX client dashboard',
    description: 'Self-service — callable by any ADMIN-role user of the calling client. Returns a one-time invite link; no mailer is wired up yet, so deliver it manually.',
  })
  invite(@Req() req: { user: ClientAuthUser }, @Body() dto: InviteClientUserDto) {
    return this.clientAuth.inviteAsClientAdmin(req.user, dto);
  }

  @Post('accept-invite')
  @RateLimit(AUTH_RULE)
  @HttpCode(200)
  @ApiOperation({ summary: 'Accept a VetX client dashboard invite', description: 'Activates the account. Sign in afterwards via GET /client-auth/oidc/authorize-url.' })
  acceptInvite(@Body() dto: AcceptInviteDto) {
    return this.clientAuth.acceptInvite(dto.token);
  }

  @Get('oidc/authorize-url')
  @ApiOperation({ summary: 'Get the Golink Identity sign-in URL', description: 'Frontend redirects the browser to the returned URL to start the WSO2 OIDC login.' })
  getAuthorizeUrl() {
    return this.clientAuth.getAuthorizeUrl();
  }

  @Post('oidc/callback')
  @RateLimit(AUTH_RULE)
  @HttpCode(200)
  @ApiOperation({
    summary: 'Complete Golink Identity sign-in',
    description: 'Exchanges the authorization code from the OIDC redirect for a VetX client-portal session token. The email in the WSO2 id_token must match an ACTIVE VetxUser.',
  })
  @ApiResponse({ status: 401, description: 'No matching active account, or code/state exchange failed' })
  oidcCallback(@Body() dto: OidcCallbackDto) {
    return this.clientAuth.handleOidcCallback(dto.code, dto.state);
  }

  @Get('me')
  @UseGuards(ClientJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the current client-portal user' })
  me(@Req() req: { user: ClientAuthUser }) {
    return this.clientAuth.getMe(req.user.id);
  }
}
