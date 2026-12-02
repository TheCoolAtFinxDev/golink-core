import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { hashPassword, verifyPassword } from '../auth/password.util';
import { BuiltInRoles, FourEyesDefaults, PermissionCodes, PermissionDefinitions } from '../auth/permissions.constants';

/** Portal modules only platform administrators (super admins) see. */
const PLATFORM_MODULES = ['users', 'roles'] as const;
/** Modules a merchant-scoped user sees, each gated on the permission that backs its page. */
const MERCHANT_MODULES: Array<{ module: string; permission?: string }> = [
  { module: 'dashboard' },
  { module: 'merchants', permission: PermissionCodes.MERCHANTS_READ },
  { module: 'payments', permission: PermissionCodes.PAYMENTS_READ },
  { module: 'payment-links', permission: PermissionCodes.PAYMENT_LINKS_READ },
  { module: 'cps-batches', permission: PermissionCodes.CPS_BATCHES_READ },
  { module: 'approvals', permission: PermissionCodes.APPROVALS_READ },
];

@Injectable()
export class AdminAuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.systemUser.findUnique({
      where: { email: email.toLowerCase().trim() },
      include: {
        memberships: {
          where: { isActive: true },
          include: {
            merchant: { select: { id: true, name: true, slug: true } },
            role: { include: { permissionGrants: { include: { permission: { select: { code: true, isActive: true } } } } } },
          },
        },
      },
    });
    if (!user || !user.isActive) throw new UnauthorizedException('Invalid credentials');

    const valid = verifyPassword(password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const payload = { sub: user.id, email: user.email, isSuperAdmin: user.isSuperAdmin };
    const token = this.jwt.sign(payload);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        isSuperAdmin: user.isSuperAdmin,
        ...this.portalAccess(user),
      },
    };
  }

  /** What the portal may show. Display only — the API enforces the same rules per request
   *  (PermissionGuard + merchant scope), so a tampered sessionStorage gains nothing. */
  private portalAccess(user: {
    isSuperAdmin: boolean;
    memberships: Array<{
      isPrimary: boolean;
      merchant: { id: string; name: string; slug: string };
      role: { name: string; permissionGrants: Array<{ permission: { code: string; isActive: boolean } }> };
    }>;
  }) {
    if (user.isSuperAdmin) {
      return {
        scope: 'SYSTEM_OWNER' as const,
        capabilities: ['*'],
        visibleModules: [...PLATFORM_MODULES, ...MERCHANT_MODULES.map((m) => m.module)],
        primaryOrganizationId: null,
        accessMemberships: [],
      };
    }
    const permissions = [...new Set(
      user.memberships.flatMap((m) => m.role.permissionGrants.filter((g) => g.permission.isActive).map((g) => g.permission.code)),
    )];
    const primary = user.memberships.find((m) => m.isPrimary) ?? user.memberships[0];
    return {
      scope: 'ORGANIZATION' as const,
      capabilities: permissions,
      visibleModules: MERCHANT_MODULES.filter((m) => !m.permission || permissions.includes(m.permission)).map((m) => m.module),
      primaryOrganizationId: primary?.merchant.id ?? null,
      accessMemberships: user.memberships.map((m) => ({
        organizationId: m.merchant.id,
        organizationType: 'MERCHANT' as const,
        organizationName: m.merchant.name,
        organizationCode: m.merchant.slug,
        role: m.role.name,
        permissions: m.role.permissionGrants.filter((g) => g.permission.isActive).map((g) => g.permission.code),
      })),
    };
  }

  /** First-run bootstrap only. The seed endpoints are unauthenticated, so once any user exists
   *  they must refuse — otherwise anyone could mint a super admin. Further users are created by an
   *  authenticated admin through POST /users. */
  async createAdmin(email: string, name: string, password: string) {
    if ((await this.prisma.systemUser.count()) > 0) {
      throw new ForbiddenException('Bootstrap is already complete — ask an existing admin to create your account');
    }
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await this.prisma.systemUser.findUnique({ where: { email: normalizedEmail } });
    if (existing) throw new ConflictException(`User ${normalizedEmail} already exists`);

    await this.bootstrapRbac();

    const passwordHash = hashPassword(password);
    const user = await this.prisma.systemUser.create({
      data: { email: normalizedEmail, name, passwordHash, isSuperAdmin: true, isActive: true },
    });

    return { id: user.id, email: user.email, name: user.name };
  }

  /**
   * Adds permissions and built-in roles defined in code. It never overwrites what is in the
   * database: existing grants and their 4-eyes flags are changed only through the roles API (which
   * needs a second approver). A default grant is added only when its role or its permission is new,
   * so a removal approved through 4-eyes is not undone by a restart.
   */
  async bootstrapRbac() {
    const newPermissionCodes = new Set<string>();
    for (const def of PermissionDefinitions) {
      const existing = await this.prisma.permission.findUnique({ where: { code: def.code }, select: { id: true } });
      if (!existing) newPermissionCodes.add(def.code);
      await this.prisma.permission.upsert({
        where: { code: def.code },
        update: { name: def.name, description: def.description, category: def.category },
        create: { code: def.code, name: def.name, description: def.description, category: def.category },
      });
    }

    for (const roleDef of BuiltInRoles) {
      const before = await this.prisma.systemRole.findUnique({ where: { name: roleDef.name }, select: { id: true } });
      const role = await this.prisma.systemRole.upsert({
        where: { name: roleDef.name },
        update: { description: roleDef.description, isBuiltIn: true },
        create: { name: roleDef.name, description: roleDef.description, isBuiltIn: true },
      });

      for (const code of roleDef.permissions) {
        if (before && !newPermissionCodes.has(code)) continue;
        const permission = await this.prisma.permission.findUnique({ where: { code } });
        if (!permission) continue;
        await this.prisma.rolePermission.upsert({
          where: { roleId_permissionId: { roleId: role.id, permissionId: permission.id } },
          update: {},
          create: { roleId: role.id, permissionId: permission.id, requires4Eyes: FourEyesDefaults[code] ?? false },
        });
      }
    }
  }

  async changeOwnPassword(userId: string, currentPassword: string, newPassword: string): Promise<void> {
    const user = await this.prisma.systemUser.findUnique({ where: { id: userId }, select: { passwordHash: true, isActive: true } });
    if (!user?.isActive || !verifyPassword(currentPassword, user.passwordHash)) {
      throw new BadRequestException('Current password is incorrect');
    }
    if (currentPassword === newPassword) throw new ConflictException('Choose a password different from the current one');
    await this.prisma.systemUser.update({ where: { id: userId }, data: { passwordHash: hashPassword(newPassword) } });
  }

  async getMe(userId: string) {
    const user = await this.prisma.systemUser.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return { id: user.id, email: user.email, name: user.name, isSuperAdmin: user.isSuperAdmin };
  }
}
