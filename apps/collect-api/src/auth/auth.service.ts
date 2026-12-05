import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async currentUser(userId: string) {
    const user = await this.prisma.systemUser.findUnique({
      where: { id: userId },
      select: {
        id: true, email: true, isActive: true,
        memberships: {
          where: { isActive: true, organization: { isActive: true } },
          orderBy: { organization: { name: 'asc' } },
          select: { role: true, organization: { select: { id: true, name: true, code: true } } },
        },
      },
    });
    if (!user?.isActive) throw new UnauthorizedException();
    return { id: user.id, email: user.email, memberships: user.memberships };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.systemUser.findUnique({ where: { email } });
    if (!user || !user.passwordHash) throw new UnauthorizedException('Invalid credentials');
    if (!user.isActive) throw new UnauthorizedException('Account is inactive');

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, email: user.email };
    return { accessToken: this.jwt.sign(payload) };
  }
}
