import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { MerchantAuthUser } from '../auth/auth.types';
import { requiredSecret } from '../common/required-secret';

@Injectable()
export class MerchantJwtStrategy extends PassportStrategy(Strategy, 'merchant-jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: requiredSecret(config, 'MERCHANT_JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; merchantId: string }): Promise<MerchantAuthUser> {
    const user = await this.prisma.merchantUser.findUnique({ where: { id: payload.sub } });

    if (!user || user.status !== 'ACTIVE' || user.merchantId !== payload.merchantId) {
      throw new UnauthorizedException('User not found or inactive');
    }

    return {
      id: user.id,
      merchantId: user.merchantId,
      email: user.email,
      name: user.name,
      role: user.role,
    };
  }
}
