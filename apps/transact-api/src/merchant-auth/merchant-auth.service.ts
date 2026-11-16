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

  async invite(dto: InviteMerchantUserDto) {
    const email = dto.email.toLowerCase().trim();
    const merchant = await this.prisma.merchant.findUnique({ where: { id: dto.merchantId }, select: { id: true } });
    if (!merchant) throw new NotFoundException(`Merchant ${dto.merchantId} not found`);

    const existing = await this.prisma.merchantUser.findUnique({ where: { email } });
    if (existing && existing.status !== 'PENDING') {
      throw new ConflictException(`Merchant portal user ${email} already exists`);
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
      },
      create: {
        merchantId: dto.merchantId,
        email,
        name: dto.name.trim(),
        role: dto.role ?? MerchantUserRole.VIEWER,
        inviteTokenHash: hash,
        inviteExpiresAt,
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

  getAuthorizeUrl(): { url: string } {
    const state = this.jwt.sign({ purpose: 'oidc-state' }, { expiresIn: STATE_TTL });

    const params = new URLSearchParams({
      response_type: 'code',
      client_id: this.config.getOrThrow<string>('WSO2_CLIENT_ID'),
      redirect_uri: this.config.getOrThrow<string>('WSO2_REDIRECT_URI'),
      scope: 'openid profile email',
      state,
    });

    return { url: `${this.config.getOrThrow<string>('WSO2_AUTHORIZE_URL')}?${params.toString()}` };
  }

  async handleOidcCallback(code: string, state: string) {
    try {
      this.jwt.verify(state);
    } catch {
      throw new UnauthorizedException('Invalid or expired login attempt — please try signing in again');
    }

    const clientId = this.config.getOrThrow<string>('WSO2_CLIENT_ID');
    const clientSecret = this.config.getOrThrow<string>('WSO2_CLIENT_SECRET');
    const redirectUri = this.config.getOrThrow<string>('WSO2_REDIRECT_URI');
    const tokenUrl = this.config.getOrThrow<string>('WSO2_TOKEN_URL');

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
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
    const user = await this.prisma.merchantUser.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return {
      id: user.id,
      merchantId: user.merchantId,
      email: user.email,
      name: user.name,
      role: user.role,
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
