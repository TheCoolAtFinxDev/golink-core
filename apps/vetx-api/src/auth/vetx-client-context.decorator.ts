import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type { VetxClientContext } from './api-key.guard';

export const CallingClient = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): VetxClientContext => {
    const request = ctx.switchToHttp().getRequest<Request>();
    return request.vetxClient!;
  },
);
