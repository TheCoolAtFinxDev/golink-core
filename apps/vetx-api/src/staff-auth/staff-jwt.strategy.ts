import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';
import { StaffAuthUser } from './staff-auth.types';
import { requiredSecret } from '../common/required-secret';

@Injectable()
export class StaffJwtStrategy extends PassportStrategy(Strategy, 'staff-jwt') {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: requiredSecret(config, 'STAFF_JWT_SECRET'),
    });
  }

  async validate(payload: { sub: string; email: string }): Promise<StaffAuthUser> {
    const user = await this.prisma.vetxSystemUser.findUnique({ where: { id: payload.sub } });
    if (!user || !user.isActive) throw new UnauthorizedException('User not found or inactive');
    return { id: user.id, email: user.email, isSuperAdmin: user.isSuperAdmin };
  }
}
