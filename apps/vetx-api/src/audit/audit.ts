import {
  CallHandler,
  ExecutionContext,
  Global,
  Injectable,
  Logger,
  Module,
  NestInterceptor,
  SetMetadata,
} from '@nestjs/common';
import { APP_INTERCEPTOR, Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { AuditActorType } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';

export interface AuditSpec {
  action: string;
  resourceType: string;
  /** Route param holding the resource id (default `id`). */
  idParam?: string;
}

const AUDIT_KEY = 'vetx:audit';

/** Record who called this route, on what, and with which outcome. */
export const Audit = (action: string, resourceType: string, idParam = 'id') =>
  SetMetadata(AUDIT_KEY, { action, resourceType, idParam } satisfies AuditSpec);

export interface AuditEntry {
  actorType: AuditActorType;
  actorId?: string | null;
  clientId?: string | null;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  method?: string;
  path?: string;
  statusCode?: number;
  ip?: string;
  requestId?: string;
}

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly prisma: PrismaService) {}

  /** Never throws: a failed audit write is logged, not surfaced to the caller. */
  async record(entry: AuditEntry) {
    try {
      await this.prisma.auditEvent.create({ data: entry });
    } catch (err) {
      this.logger.error(`Audit write failed for ${entry.action} ${entry.resourceId ?? ''}: ${(err as Error).message}`);
    }
  }
}

type RequestUser = { id: string; clientId?: string; isSuperAdmin?: boolean };

export function auditActor(req: Request): Pick<AuditEntry, 'actorType' | 'actorId' | 'clientId'> | null {
  if (req.vetxClient) {
    return { actorType: AuditActorType.CLIENT_API, actorId: req.vetxClient.clientId, clientId: req.vetxClient.clientId };
  }
  const user = (req as Request & { user?: RequestUser }).user;
  if (user?.clientId) return { actorType: AuditActorType.CLIENT_USER, actorId: user.id, clientId: user.clientId };
  if (user && user.isSuperAdmin !== undefined) return { actorType: AuditActorType.STAFF, actorId: user.id, clientId: null };
  return null;
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly audit: AuditService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const spec = this.reflector.get<AuditSpec | undefined>(AUDIT_KEY, context.getHandler());
    if (spec && context.getType() === 'http') {
      const req = context.switchToHttp().getRequest<Request>();
      const res = context.switchToHttp().getResponse<Response>();
      // Interceptors only run once guards have passed, so the actor is known.
      // `finish` sees the final status, including errors raised by the handler.
      res.once('finish', () => {
        const actor = auditActor(req);
        if (!actor) return;
        void this.audit.record({
          ...actor,
          action: spec.action,
          resourceType: spec.resourceType,
          resourceId: (req.params?.[spec.idParam ?? 'id'] as string | undefined) ?? null,
          method: req.method,
          path: req.route?.path ?? req.path,
          statusCode: res.statusCode,
          ip: req.ip,
          requestId: req.requestId,
        });
      });
    }
    return next.handle();
  }
}

@Global()
@Module({
  providers: [AuditService, { provide: APP_INTERCEPTOR, useClass: AuditInterceptor }],
  exports: [AuditService],
})
export class AuditModule {}
