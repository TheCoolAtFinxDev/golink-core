import { randomBytes, createHash } from 'crypto';
import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { createRemoteJWKSet, jwtVerify } from 'jose';
import { PrismaService } from '../prisma/prisma.service';
import { MerchantUserRole } from '../../generated/prisma';
import { InviteMerchantUserDto } from './dto/merchant-auth.dto';

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const STATE_TTL = '10m';

/** RFC 7636 S256: base64url(SHA-256(code_verifier)). */
export function pkceChallenge(codeVerifier: string): string {
  return createHash('sha256').update(codeVerifier).digest('base64url');
}

function generateToken(): { raw: string; hash: string } {
  const raw = randomBytes(32).toString('hex');
  const hash = createHash('sha256').update(raw).digest('hex');
  return { raw, hash };
}

@Injectable()
export class MerchantAuthService {
  private jwks: ReturnType<typeof createRemoteJWKSet> | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private portalUrl(): string {
    return this.config.get<string>('MERCHANT_PORTAL_URL', 'https://transact.golink.co.ls/merchant');
  }

  private getJwks() {
    if (!this.jwks) {
      this.jwks = createRemoteJWKSet(new URL(this.config.getOrThrow<string>('WSO2_JWKS_URL')));
    }
    return this.jwks;
  }

  async invite(dto: InviteMerchantUserDto, invitedByUserId?: string) {
    const email = dto.email.toLowerCase().trim();
    const merchant = await this.prisma.merchant.findUnique({ where: { id: dto.merchantId }, select: { id: true } });
    if (!merchant) throw new NotFoundException(`Merchant ${dto.merchantId} not found`);

    const existing = await this.prisma.merchantUser.findUnique({ where: { email } });
    if (existing && existing.status !== 'PENDING') {
      throw new ConflictException(`Merchant portal user ${email} already exists`);
    }
    // A pending invite belongs to the merchant that sent it. Re-inviting the
    // same email from another merchant used to move the invitee across
    // silently; refuse instead.
    if (existing && existing.merchantId !== dto.merchantId) {
      throw new ConflictException(`${email} has a pending invite from another merchant`);
    }

    const { raw, hash } = generateToken();
    const inviteExpiresAt = new Date(Date.now() + INVITE_TTL_MS);

    const user = await this.prisma.merchantUser.upsert({
      where: { email },
      update: {
        merchantId: dto.merchantId,
        name: dto.name.trim(),
        role: dto.role ?? MerchantUserRole.VIEWER,
        inviteTokenHash: hash,
        inviteExpiresAt,
        invitedByUserId,
      },
      create: {
        merchantId: dto.merchantId,
        email,
        name: dto.name.trim(),
        role: dto.role ?? MerchantUserRole.VIEWER,
        inviteTokenHash: hash,
        inviteExpiresAt,
        invitedByUserId,
      },
    });

    return {
      merchantUserId: user.id,
      email: user.email,
      inviteToken: raw,
      inviteUrl: `${this.portalUrl()}/accept-invite?token=${raw}`,
      expiresAt: inviteExpiresAt,
    };
  }

  async acceptInvite(token: string) {
    const hash = createHash('sha256').update(token).digest('hex');
    const user = await this.prisma.merchantUser.findFirst({ where: { inviteTokenHash: hash } });

    if (!user || !user.inviteExpiresAt || user.inviteExpiresAt < new Date()) {
      throw new UnauthorizedException('Invite link is invalid or has expired');
    }

    await this.prisma.merchantUser.update({
      where: { id: user.id },
      data: { status: 'ACTIVE', inviteTokenHash: null, inviteExpiresAt: null },
    });

    return { ok: true, email: user.email };
  }

  getAuthorizeUrl(codeChallenge: string, nonce: string): { url: string } {
    // The PKCE challenge and nonce live inside the signed state, so callback
    // can check both without server-side session storage.
    const state = this.jwt.sign({ purpose: 'oidc-state', cc: codeChallenge, nonce }, { expiresIn: STATE_TTL });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.config.getOrThrow<string>('WSO2_CLIENT_ID'),
      redirect_uri: this.config.getOrThrow<string>('WSO2_REDIRECT_URI'),
      scope: 'openid profile email',
      state,
      nonce,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    return { url: `${this.config.getOrThrow<string>('WSO2_AUTHORIZE_URL')}?${params.toString()}` };
  }

  async handleOidcCallback(code: string, state: string, codeVerifier: string) {
    let bound: { purpose?: string; cc?: string; nonce?: string };
    try {
      bound = this.jwt.verify(state);
    } catch {
      throw new UnauthorizedException('Invalid or expired login attempt — please try signing in again');
    }
    // Checked here as well as by WSO2, so the binding holds even if the IdP
    // application isn't configured to enforce PKCE.
    if (bound.purpose !== 'oidc-state' || !bound.cc || !bound.nonce || pkceChallenge(codeVerifier) !== bound.cc) {
      throw new UnauthorizedException('This sign-in was not started from this browser — please try signing in again');
    }

    const clientId = this.config.getOrThrow<string>('WSO2_CLIENT_ID');
    const clientSecret = this.config.getOrThrow<string>('WSO2_CLIENT_SECRET');
    const redirectUri = this.config.getOrThrow<string>('WSO2_REDIRECT_URI');
    const tokenUrl = this.config.getOrThrow<string>('WSO2_TOKEN_URL');

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      code_verifier: codeVerifier,
    });

    const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basicAuth}`,
      },
      body: body.toString(),
    });

    if (!tokenResponse.ok) {
      throw new UnauthorizedException('Failed to exchange authorization code with identity provider');
    }

    const tokenSet = (await tokenResponse.json()) as { id_token?: string };
    if (!tokenSet.id_token) throw new UnauthorizedException('Identity provider did not return an id_token');

    const { payload } = await jwtVerify(tokenSet.id_token, this.getJwks(), {
      issuer: this.config.getOrThrow<string>('WSO2_ISSUER'),
      audience: clientId,
    });

    if (payload['nonce'] !== bound.nonce) throw new UnauthorizedException('Identity token does not belong to this sign-in');

    const email = typeof payload.email === 'string' ? payload.email.toLowerCase().trim() : undefined;
    if (!email) throw new UnauthorizedException('Identity provider did not return an email claim');

    const user = await this.prisma.merchantUser.findUnique({ where: { email } });
    if (!user || user.status !== 'ACTIVE') {
      throw new UnauthorizedException(
        'No active merchant portal account for this Golink Identity — ask an administrator to invite you',
      );
    }

    return this.issueToken(user.id, user.merchantId, user.email, user.role);
  }

  async getMe(userId: string) {
    const user = await this.prisma.merchantUser.findUnique({
      where: { id: userId },
      include: { merchant: { select: { name: true, slug: true, status: true, kybStatus: true } } },
    });
    if (!user) throw new NotFoundException('User not found');
    return {
      id: user.id,
      merchantId: user.merchantId,
      email: user.email,
      name: user.name,
      role: user.role,
      merchant: user.merchant,
    };
  }

  private issueToken(id: string, merchantId: string, email: string, role: MerchantUserRole) {
    const payload = { sub: id, merchantId, email, role };
    return {
      token: this.jwt.sign(payload),
      user: { id, merchantId, email, role },
    };
  }
}
