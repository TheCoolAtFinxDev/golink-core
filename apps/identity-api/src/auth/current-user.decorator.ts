import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { AuthenticatedRequest, IdentityActor } from './identity-access';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): IdentityActor => {
    const request = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return request.user;
  },
);
