import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { createRemoteJWKSet, decodeProtectedHeader } from 'jose';
import { PrismaService } from '../prisma/prisma.service';

// Claims of an OIDC token issued by the external identity provider (WSO2).
export interface JwtPayload {
  sub: string;
  iss?: string;
  email?: string;
  name?: string;
}

/**
 * Validates bearer tokens issued by the suite's external identity provider.
 * When WSO2_JWKS_URL is configured, tokens are verified against its JWKS
 * (RS256, optional issuer/audience checks — the same WSO2_* configuration
 * idiom used by transact-api and vetx-api). Otherwise JWT_SECRET is used as
 * a symmetric key, for local development and tests only.
 *
 * Identity-api does not issue tokens or store passwords; it maps the token's
 * (issuer, subject) pair onto its own User record, creating it on first
 * sight (JIT provisioning). Membership and entitlement access is resolved
 * from the database per request, never from token claims.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    const jwksUrl = config.get<string>('WSO2_JWKS_URL');
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      ...(jwksUrl
        ? {
            secretOrKeyProvider: jwksKeyProvider(jwksUrl),
            algorithms: ['RS256'],
            ...(config.get<string>('WSO2_ISSUER') ? { issuer: config.get<string>('WSO2_ISSUER') } : {}),
            ...(config.get<string>('WSO2_AUDIENCE') ? { audience: config.get<string>('WSO2_AUDIENCE') } : {}),
          }
        : {
            secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
            algorithms: ['HS256'],
          }),
    });
  }

  async validate(payload: JwtPayload) {
    if (typeof payload.sub !== 'string' || !payload.sub) throw new UnauthorizedException();
    const issuer = typeof payload.iss === 'string' && payload.iss ? payload.iss : 'local';
    const user = await this.provision(issuer, payload);
    if (!user.isActive) throw new UnauthorizedException();
    return { userId: user.id, email: user.email, subject: user.externalSubject };
  }

  private async provision(issuer: string, payload: JwtPayload) {
    const existing = await this.prisma.user.findUnique({
      where: { externalIssuer_externalSubject: { externalIssuer: issuer, externalSubject: payload.sub } },
    });
    if (existing) return existing;
    const email = typeof payload.email === 'string' ? payload.email.toLowerCase().trim() : undefined;
    if (!email) throw new UnauthorizedException('Identity provider did not return an email claim');
    const conflict = await this.prisma.user.findUnique({ where: { email } });
    // Never attach a new external subject to an existing email silently.
    if (conflict) throw new UnauthorizedException('Email is already linked to another identity');
    return this.prisma.user.create({
      data: {
        externalIssuer: issuer,
        externalSubject: payload.sub,
        email,
        displayName: typeof payload.name === 'string' ? payload.name : null,
      },
    });
  }
}

type SecretOrKeyDone = (err: Error | null, secretOrKey?: string | Buffer) => void;

function jwksKeyProvider(jwksUrl: string) {
  const jwks = createRemoteJWKSet(new URL(jwksUrl));
  return (_req: unknown, rawJwtToken: string, done: SecretOrKeyDone) => {
    Promise.resolve()
      .then(() => jwks(decodeProtectedHeader(rawJwtToken)))
      // jose resolves asymmetric keys as KeyObject, which jsonwebtoken accepts.
      .then((key) => done(null, key as unknown as Buffer))
      .catch((err: Error) => done(err));
  };
}
