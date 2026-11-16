import { HttpException, HttpStatus, Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

export const MAX_FAILED_LOGINS = 5;
export const LOCKOUT_MINUTES = 15;

// Compared against when the email is unknown, so a miss costs the same bcrypt
// work as a wrong password and response timing doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('vetx-dummy-password-for-timing', 10);

@Injectable()
export class StaffAuthService {
  private readonly logger = new Logger(StaffAuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string, now = new Date()) {
    const user = await this.prisma.vetxSystemUser.findUnique({ where: { email: email.toLowerCase() } });
    const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);

    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    if (user.lockedUntil && user.lockedUntil > now) {
      const minutes = Math.ceil((user.lockedUntil.getTime() - now.getTime()) / 60_000);
      throw new HttpException(
        { message: `Account temporarily locked after repeated failed sign-ins; try again in ${minutes} min`, code: 'account_locked' },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (!valid) {
      const failed = user.failedLoginCount + 1;
      const lock = failed >= MAX_FAILED_LOGINS;
      await this.prisma.vetxSystemUser.update({
        where: { id: user.id },
        data: {
          failedLoginCount: lock ? 0 : failed,
          lockedUntil: lock ? new Date(now.getTime() + LOCKOUT_MINUTES * 60_000) : undefined,
        },
      });
      if (lock) this.logger.warn(`Staff account ${user.id} locked for ${LOCKOUT_MINUTES} min after ${failed} failed sign-ins`);
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.vetxSystemUser.update({
      where: { id: user.id },
      data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: now },
    });
    const payload = { sub: user.id, email: user.email, isSuperAdmin: user.isSuperAdmin };
    return { accessToken: this.jwt.sign(payload) };
  }
}
