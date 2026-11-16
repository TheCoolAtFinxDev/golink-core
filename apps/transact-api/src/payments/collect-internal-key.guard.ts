import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class CollectInternalKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const configured = this.config.get<string>('TRANSACT_INTERNAL_API_KEY', '');
    if (!configured) {
      throw new UnauthorizedException('TRANSACT_INTERNAL_API_KEY is not configured');
    }

    const provided = request.headers['x-internal-key'];
    if (typeof provided !== 'string' || provided !== configured) {
      throw new UnauthorizedException('Invalid X-Internal-Key header');
    }

    return true;
  }
}
