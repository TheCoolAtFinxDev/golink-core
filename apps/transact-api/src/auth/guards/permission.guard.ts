import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRED_PERMISSION_KEY } from '../decorators/require-permission.decorator';
import { AuthUser } from '../auth.types';
import { MERCHANT_PARAM_KEY, PLATFORM_ONLY_KEY, canAccessMerchant, isPlatformUser } from '../merchant-scope';

/**
 * Checks, in order: platform-only routes, the required permission, and tenant scope for any
 * merchant id the request names (route param marked with @MerchantParam, `?merchantId=`, or a
 * body `merchantId`). Lists with no merchant named are narrowed in the controller/service via
 * merchantScope(); single resources looked up by their own id are checked there too.
 */
@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    const required = this.reflector.getAllAndOverride<string | undefined>(REQUIRED_PERMISSION_KEY, targets);
    const platformOnly = this.reflector.getAllAndOverride<boolean | undefined>(PLATFORM_ONLY_KEY, targets);
    const merchantParam = this.reflector.getAllAndOverride<string | undefined>(MERCHANT_PARAM_KEY, targets);

    if (!required && !platformOnly && !merchantParam) return true;

    const request = context.switchToHttp().getRequest();
    const user: AuthUser | undefined = request.user;
    if (!user) throw new ForbiddenException('Missing authenticated user');

    if (isPlatformUser(user)) return true;

    if (platformOnly) throw new ForbiddenException('This action is restricted to platform administrators');

    if (required && !user.permissions.includes(required)) {
      throw new ForbiddenException(`Missing permission: ${required}`);
    }

    const named = [
      merchantParam ? request.params?.[merchantParam] : undefined,
      request.query?.merchantId,
      request.body?.merchantId,
    ];
    for (const merchantId of named) {
      if (merchantId === undefined || merchantId === null || merchantId === '') continue;
      if (typeof merchantId !== 'string' || !canAccessMerchant(user, merchantId)) {
        throw new ForbiddenException('Merchant is outside your access scope');
      }
    }

    return true;
  }
}
