import { ExecutionContext, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionGuard } from './permission.guard';
import { REQUIRED_PERMISSION_KEY } from '../decorators/require-permission.decorator';
import { MERCHANT_PARAM_KEY, PLATFORM_ONLY_KEY, assertMerchantAccess, merchantScope, merchantWhere, redactSecrets } from '../merchant-scope';
import { AuthUser } from '../auth.types';

const OWN = 'merchant-own';
const OTHER = 'merchant-other';

const scopedOperator: AuthUser = {
  id: 'u1',
  email: 'op@merchant.test',
  name: 'Merchant Operator',
  isSuperAdmin: false,
  permissions: ['payments.read', 'merchants.read', 'users.read', 'cps_batches.manage'],
  permissionsRequiring4Eyes: [],
  merchantIds: [OWN],
};
const superAdmin: AuthUser = { ...scopedOperator, id: 'u0', isSuperAdmin: true, permissions: [], merchantIds: [] };

function run(
  user: AuthUser,
  meta: { permission?: string; platformOnly?: boolean; merchantParam?: string },
  req: { params?: Record<string, string>; query?: Record<string, unknown>; body?: Record<string, unknown> } = {},
) {
  const reflector = {
    getAllAndOverride: (key: string) =>
      key === REQUIRED_PERMISSION_KEY ? meta.permission : key === PLATFORM_ONLY_KEY ? meta.platformOnly : key === MERCHANT_PARAM_KEY ? meta.merchantParam : undefined,
  } as unknown as Reflector;
  const ctx = {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user, params: {}, query: {}, body: {}, ...req }) }),
  } as unknown as ExecutionContext;
  return new PermissionGuard(reflector).canActivate(ctx);
}

describe('PermissionGuard — tenant isolation', () => {
  it('lets a scoped user act on their own merchant', () => {
    expect(run(scopedOperator, { permission: 'merchants.read', merchantParam: 'id' }, { params: { id: OWN } })).toBe(true);
  });

  it("refuses another merchant's id in the route param", () => {
    expect(() => run(scopedOperator, { permission: 'merchants.read', merchantParam: 'id' }, { params: { id: OTHER } })).toThrow(ForbiddenException);
  });

  it("refuses another merchant's id in ?merchantId on any admin route", () => {
    expect(() => run(scopedOperator, { permission: 'payments.read' }, { query: { merchantId: OTHER } })).toThrow(ForbiddenException);
  });

  it("refuses another merchant's id in the request body", () => {
    expect(() => run(scopedOperator, { permission: 'payments.read' }, { body: { merchantId: OTHER } })).toThrow(ForbiddenException);
  });

  it('refuses an array smuggled in as merchantId', () => {
    expect(() => run(scopedOperator, { permission: 'payments.read' }, { query: { merchantId: [OWN, OTHER] } })).toThrow(ForbiddenException);
  });

  it('refuses platform-only routes to scoped users even when the role grants the permission', () => {
    expect(() => run(scopedOperator, { permission: 'users.read', platformOnly: true })).toThrow(ForbiddenException);
    expect(() => run(scopedOperator, { permission: 'cps_batches.manage', platformOnly: true })).toThrow(ForbiddenException);
  });

  it('still enforces the permission itself', () => {
    expect(() => run(scopedOperator, { permission: 'roles.manage' })).toThrow(ForbiddenException);
  });

  it('lets super admins through everything', () => {
    expect(run(superAdmin, { permission: 'users.manage', platformOnly: true, merchantParam: 'id' }, { params: { id: OTHER } })).toBe(true);
  });
});

describe('merchant scope helpers', () => {
  it("narrows an unfiltered list to the scoped user's merchants", () => {
    expect(merchantWhere(merchantScope(scopedOperator))).toEqual({ merchantId: { in: [OWN] } });
  });

  it('a scoped user with no memberships sees nothing, not everything', () => {
    expect(merchantWhere(merchantScope({ ...scopedOperator, merchantIds: [] }))).toEqual({ merchantId: { in: [] } });
  });

  it('leaves super admin lists unfiltered', () => {
    expect(merchantWhere(merchantScope(superAdmin))).toEqual({});
  });

  it("404s on a single resource belonging to another merchant", () => {
    expect(() => assertMerchantAccess(scopedOperator, OTHER)).toThrow(NotFoundException);
    expect(() => assertMerchantAccess(scopedOperator, null)).toThrow(NotFoundException);
    expect(() => assertMerchantAccess(scopedOperator, OWN)).not.toThrow();
  });
});

describe('redactSecrets', () => {
  it('masks provider credentials but keeps non-secret settings', () => {
    expect(
      redactSecrets({ apiKey: 'live-123', consumerSecret: 's', shortCode: '174379', environment: 'sandbox', nested: { password: 'p', url: 'https://x' }, empty: '' }),
    ).toEqual({ apiKey: '••••••••', consumerSecret: '••••••••', shortCode: '174379', environment: 'sandbox', nested: { password: '••••••••', url: 'https://x' }, empty: '' });
  });
});
