import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { ClientAuthUser } from './client-auth.types';
import { requiredSecret } from '../common/required-secret';

@Injectable()
export class ClientJwtStrategy extends PassportStrategy(Strategy, 'client-jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: requiredSecret(config, 'CLIENT_JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; clientId: string }): Promise<ClientAuthUser> {
    const user = await this.prisma.vetxUser.findUnique({ where: { id: payload.sub } });

    if (!user || user.status !== 'ACTIVE' || user.clientId !== payload.clientId) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return { id: user.id, clientId: user.clientId, email: user.email, name: user.name, role: user.role };
  }
}
