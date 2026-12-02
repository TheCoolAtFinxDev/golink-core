import { NotFoundException, SetMetadata } from '@nestjs/common';
import { AuthUser } from './auth.types';

/**
 * Tenant isolation for the admin (system-user) API.
 *
 * Super admins are platform staff and see every merchant. Every other system user is scoped to
 * the merchants they hold an active membership for (AuthUser.merchantIds, read from the database
 * on each request — never from anything the client sends). Permissions say *what* a user may do;
 * scope says *to whom*. Both must pass.
 */

export const PLATFORM_ONLY_KEY = 'platform_only';
/** Route (or controller) is a platform operation — super admins only, whatever the role grants. */
export const PlatformOnly = () => SetMetadata(PLATFORM_ONLY_KEY, true);

export const MERCHANT_PARAM_KEY = 'merchant_param';
/** Route param that carries a merchant id; PermissionGuard checks it against the caller's scope. */
export const MerchantParam = (name = 'id') => SetMetadata(MERCHANT_PARAM_KEY, name);

/** undefined = unrestricted (super admin); string[] = a scoped user's merchants. */
export type MerchantScope = string | string[] | undefined;

export function isPlatformUser(user: AuthUser): boolean {
  return user.isSuperAdmin === true;
}

export function canAccessMerchant(user: AuthUser, merchantId: string | null | undefined): boolean {
  if (isPlatformUser(user)) return true;
  return !!merchantId && user.merchantIds.includes(merchantId);
}

/** Throws 404 rather than 403 so an out-of-scope caller can't probe which ids exist. */
export function assertMerchantAccess(user: AuthUser, merchantId: string | null | undefined): void {
  if (!canAccessMerchant(user, merchantId)) throw new NotFoundException('Not found');
}

/**
 * The merchant filter a list query must apply. A requested merchantId has already been checked
 * by PermissionGuard; with none requested, a scoped user gets exactly their own merchants.
 */
export function merchantScope(user: AuthUser, requested?: string): MerchantScope {
  if (requested) return requested;
  return isPlatformUser(user) ? undefined : user.merchantIds;
}

const SECRET_KEY = /key|secret|password|passphrase|token|pin|credential|private|cert/i;

/** Replaces secret-looking values in a PSP config with a mask, recursively. */
export function redactSecrets<T>(value: T): T {
  if (Array.isArray(value)) return value.map((v) => redactSecrets(v)) as T;
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        SECRET_KEY.test(k) && v !== null && v !== '' && typeof v !== 'object' ? '••••••••' : redactSecrets(v),
      ]),
    ) as T;
  }
  return value;
}

/** Prisma `where` fragment for a MerchantScope on a model with a `merchantId` column. */
export function merchantWhere(scope: MerchantScope): { merchantId?: string | { in: string[] } } {
  if (scope === undefined) return {};
  return Array.isArray(scope) ? { merchantId: { in: scope } } : { merchantId: scope };
}
