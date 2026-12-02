import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { createHash } from 'node:crypto';
import { ApprovalStatus, Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../auth/auth.types';
import { isPlatformUser } from '../auth/merchant-scope';
import { ALWAYS_FOUR_EYES, ApprovalExecutor, ExecutionContext, breakGlassBlockedReason } from './four-eyes';

export interface CreateApprovalDto {
  action: string;
  resourceType: string;
  resourceId?: string;
  payload: Record<string, unknown>;
  requesterNotes?: string;
  expiresInHours?: number;
}

export type GateResult<T> = T | { queued: true; approvalRequest: unknown };

/**
 * Four-eyes approvals.
 *
 * An action needs a second person when it is in ALWAYS_FOUR_EYES (moves money or changes access —
 * applies to everyone, super admins included) or when the caller's role flags it. The request is
 * stored with everything needed to perform it; a *different* platform administrator approves it,
 * and approval executes it through the executor the owning module registered.
 *
 * Break-glass: the requester, if a platform administrator, may execute their own pending request
 * alone with a written reason. It is recorded and stays flagged (ops summary + Approvals) until a
 * different administrator acknowledges it.
 */
@Injectable()
export class ApprovalsService {
  private readonly logger = new Logger(ApprovalsService.name);
  private readonly executors = new Map<string, ApprovalExecutor>();

  constructor(private readonly prisma: PrismaService) {}

  /** Called by feature modules on init. */
  registerExecutor(action: string, executor: ApprovalExecutor): void {
    this.executors.set(action, executor);
  }

  requiresApproval(actor: AuthUser, action: string, rolePermission?: string): boolean {
    return ALWAYS_FOUR_EYES.has(action) || (!!rolePermission && actor.permissionsRequiring4Eyes.includes(rolePermission));
  }

  /**
   * Runs `action` now when no second person is needed; otherwise queues it for approval.
   * Every gated action must have a registered executor, so approval actually performs it.
   */
  async gate<T>(
    actor: AuthUser,
    request: CreateApprovalDto,
    options: { rolePermission?: string } = {},
  ): Promise<GateResult<T>> {
    const executor = this.executors.get(request.action);
    if (!executor) throw new Error(`No approval executor registered for ${request.action}`);
    if (!this.requiresApproval(actor, request.action, options.rolePermission)) {
      return (await executor(request.payload, { requesterId: actor.id })) as T;
    }
    const approvalRequest = await this.create(actor, request);
    this.logger.log(`Approval requested ${approvalRequest.id} action=${request.action} by=${actor.email}`);
    return { queued: true, approvalRequest };
  }

  async create(actor: AuthUser, dto: CreateApprovalDto) {
    const expiresAt = new Date(Date.now() + (dto.expiresInHours ?? 48) * 3600 * 1000);
    return this.prisma.approvalRequest.create({
      data: {
        requesterId: actor.id,
        action: dto.action,
        resourceType: dto.resourceType,
        resourceId: dto.resourceId,
        payload: dto.payload as Prisma.InputJsonObject,
        requesterNotes: dto.requesterNotes,
        expiresAt,
        resourceVersion: await this.resourceVersion(dto.resourceType, dto.resourceId, dto.payload),
      },
      include: this.include(),
    });
  }

  async findAll(actor: AuthUser, status?: string) {
    // Scoped users see only the requests they raised; reviewing is platform-only.
    const where: Prisma.ApprovalRequestWhereInput = {
      ...(status === 'UNACKNOWLEDGED_BREAK_GLASS'
        ? { breakGlass: true, acknowledgedAt: null }
        : status ? { status: status as ApprovalStatus } : {}),
      ...(isPlatformUser(actor) ? {} : { requesterId: actor.id }),
    };
    const rows = await this.prisma.approvalRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 500,
      include: this.include(),
    });
    return rows.map((r) => this.present(r));
  }

  async findOne(id: string) {
    const req = await this.prisma.approvalRequest.findUnique({ where: { id }, include: this.include() });
    if (!req) throw new NotFoundException(`Approval request ${id} not found`);
    return req;
  }

  async findOneFor(actor: AuthUser, id: string) {
    const req = await this.findOne(id);
    if (!isPlatformUser(actor) && req.requesterId !== actor.id) {
      throw new NotFoundException(`Approval request ${id} not found`);
    }
    return this.present(req);
  }

  async approve(actor: AuthUser, id: string, notes?: string) {
    const req = await this.assertReviewable(actor, id);
    if (req.requesterId === actor.id) {
      throw new ForbiddenException('Requester cannot approve their own request (4-eyes principle)');
    }
    if (this.touchesAccount(req, actor.id)) {
      throw new ForbiddenException('You cannot approve a change to your own account');
    }
    const stale = await this.withdrawIfStale(req, actor.id);
    if (stale) return stale;
    // Claim first so two approvers can't both execute it.
    const claimed = await this.prisma.approvalRequest.updateMany({
      where: { id, status: ApprovalStatus.PENDING },
      data: { status: ApprovalStatus.APPROVED, reviewerId: actor.id, reviewerNotes: notes, resolvedAt: new Date() },
    });
    if (claimed.count !== 1) throw new ForbiddenException('Request is not pending');
    return this.execute(id, req.action, req.payload, { requesterId: req.requesterId, approverId: actor.id });
  }

  /** The requester performs their own pending request alone, with a reason. Platform admins only. */
  async breakGlass(actor: AuthUser, id: string, reason: string) {
    if (!isPlatformUser(actor)) throw new ForbiddenException('Only platform administrators can use break-glass');
    if (!reason?.trim() || reason.trim().length < 10) {
      throw new BadRequestException('Give a reason of at least 10 characters — it is recorded and reviewed');
    }
    const req = await this.findOne(id);
    if (req.requesterId !== actor.id) throw new ForbiddenException('Only the requester can break glass on a request');
    if (req.status !== ApprovalStatus.PENDING) throw new ForbiddenException('Request is not pending');
    this.assertNotExpired(req);
    const blocked = await breakGlassBlockedReason(req.action, req.payload as Record<string, unknown>, (r) => this.isOwnerRole(r));
    if (blocked) throw new ForbiddenException(blocked);
    const stale = await this.withdrawIfStale(req, actor.id);
    if (stale) return stale;
    const claimed = await this.prisma.approvalRequest.updateMany({
      where: { id, status: ApprovalStatus.PENDING },
      data: {
        status: ApprovalStatus.APPROVED,
        breakGlass: true,
        breakGlassReason: reason.trim(),
        resolvedAt: new Date(),
      },
    });
    if (claimed.count !== 1) throw new ForbiddenException('Request is not pending');
    this.logger.warn(`BREAK-GLASS ${id} action=${req.action} by=${actor.email} reason="${reason.trim()}" — awaiting acknowledgement`);
    return this.execute(id, req.action, req.payload, { requesterId: actor.id, approverId: actor.id });
  }

  /** A different administrator reviews a break-glass action after the fact. */
  async acknowledge(actor: AuthUser, id: string, notes?: string) {
    if (!isPlatformUser(actor)) throw new ForbiddenException('Only platform administrators can acknowledge');
    const req = await this.findOne(id);
    if (!req.breakGlass) throw new BadRequestException('Only break-glass actions need acknowledging');
    if (req.requesterId === actor.id) throw new ForbiddenException('A different administrator must acknowledge a break-glass action');
    if (this.touchesAccount(req, actor.id)) {
      throw new ForbiddenException('An account cannot acknowledge a break-glass action that created or changed it');
    }
    const done = await this.prisma.approvalRequest.updateMany({
      where: { id, breakGlass: true, acknowledgedAt: null },
      data: { acknowledgedById: actor.id, acknowledgedAt: new Date(), reviewerId: actor.id, reviewerNotes: notes },
    });
    if (done.count !== 1) throw new ForbiddenException('Already acknowledged');
    return this.present(await this.findOne(id));
  }

  async reject(actor: AuthUser, id: string, notes?: string) {
    const req = await this.assertReviewable(actor, id);
    if (req.requesterId === actor.id) {
      throw new ForbiddenException('Requester cannot reject their own request — cancel it instead');
    }
    const done = await this.prisma.approvalRequest.updateMany({
      where: { id, status: ApprovalStatus.PENDING },
      data: { status: ApprovalStatus.REJECTED, reviewerId: actor.id, reviewerNotes: notes, resolvedAt: new Date() },
    });
    if (done.count !== 1) throw new ForbiddenException('Request is not pending');
    return this.present(await this.findOne(id));
  }

  async cancel(actor: AuthUser, id: string) {
    const req = await this.findOne(id);
    if (req.requesterId !== actor.id && !actor.isSuperAdmin) {
      throw new ForbiddenException('Only the requester or super admin can cancel');
    }
    const done = await this.prisma.approvalRequest.updateMany({
      where: { id, status: ApprovalStatus.PENDING },
      data: { status: ApprovalStatus.CANCELLED, resolvedAt: new Date() },
    });
    if (done.count !== 1) throw new ForbiddenException('Only pending requests can be cancelled');
    return this.present(await this.findOne(id));
  }

  /** For the ops summary. */
  countUnacknowledgedBreakGlass() {
    return this.prisma.approvalRequest.count({ where: { breakGlass: true, acknowledgedAt: null } });
  }

  // ---------------------------------------------------------------------------

  private async assertReviewable(actor: AuthUser, id: string) {
    if (!isPlatformUser(actor)) {
      throw new ForbiddenException('Only platform administrators can review approval requests');
    }
    const req = await this.findOne(id);
    if (req.status !== ApprovalStatus.PENDING) throw new ForbiddenException('Request is not pending');
    this.assertNotExpired(req);
    return req;
  }

  private assertNotExpired(req: { expiresAt: Date | null; status: ApprovalStatus }) {
    if (req.expiresAt && req.expiresAt.getTime() < Date.now()) {
      throw new ForbiddenException('Request has expired — raise it again');
    }
  }

  /**
   * True when the request created or changed this account. Such an account may neither approve
   * nor acknowledge it — otherwise one person could create a second login and sign off through it.
   */
  private touchesAccount(req: { resourceType: string; resourceId: string | null; executionResult?: Prisma.JsonValue }, accountId: string): boolean {
    if (req.resourceType !== 'SystemUser') return false;
    const created = (req.executionResult as { id?: unknown } | null | undefined)?.id;
    return req.resourceId === accountId || created === accountId;
  }

  /**
   * An approval covers the exact state the request was raised against. If the record changed since
   * (payment status, rail settings, user, role…), the request is withdrawn instead of run.
   */
  private async withdrawIfStale(
    req: { id: string; resourceType: string; resourceId: string | null; payload: Prisma.JsonValue; resourceVersion: string | null },
    actorId: string,
  ) {
    if (!req.resourceVersion) return null;
    const now = await this.resourceVersion(req.resourceType, req.resourceId ?? undefined, req.payload as Record<string, unknown>);
    if (now === req.resourceVersion) return null;
    const note = `Not run: the ${req.resourceType} changed after this request was raised. Raise it again against the current state.`;
    const done = await this.prisma.approvalRequest.updateMany({
      where: { id: req.id, status: ApprovalStatus.PENDING },
      data: { status: ApprovalStatus.CANCELLED, reviewerId: actorId, reviewerNotes: note, resolvedAt: new Date() },
    });
    if (done.count !== 1) throw new ForbiddenException('Request is not pending');
    this.logger.warn(`Approval ${req.id} withdrawn: ${req.resourceType} ${req.resourceId} changed since request`);
    return this.present(await this.findOne(req.id));
  }

  /** Fingerprint of the record a request targets; null when there is nothing to compare. */
  async resourceVersion(resourceType: string, resourceId: string | undefined, payload: Record<string, unknown>): Promise<string | null> {
    let state: unknown = null;
    switch (resourceType) {
      case 'SystemUser':
        if (!resourceId) return null;
        state = await this.prisma.systemUser.findUnique({
          where: { id: resourceId },
          select: { updatedAt: true, memberships: { select: { id: true, roleId: true, isActive: true, isPrimary: true, updatedAt: true }, orderBy: { id: 'asc' } } },
        });
        break;
      case 'Merchant':
        if (!resourceId) return null;
        state = await this.prisma.merchant.findUnique({ where: { id: resourceId }, select: { status: true, updatedAt: true } });
        break;
      case 'MerchantPspConfig': {
        const rail = (payload['dto'] as { rail?: string } | undefined)?.rail;
        if (!resourceId || !rail) return null;
        state = (await this.prisma.merchantPspConfig.findUnique({
          where: { merchantId_rail: { merchantId: resourceId, rail: rail as never } },
          select: { updatedAt: true },
        })) ?? 'not-configured';
        break;
      }
      case 'PaymentInstruction': {
        const id = resourceId ?? (payload['paymentId'] as string | undefined);
        if (!id) return null;
        state = await this.prisma.paymentInstruction.findUnique({ where: { id }, select: { status: true, updatedAt: true } });
        break;
      }
      case 'SystemRole':
        if (!resourceId) return null;
        state = await this.prisma.systemRole.findUnique({
          where: { id: resourceId },
          select: { updatedAt: true, permissionGrants: { select: { permissionId: true, requires4Eyes: true }, orderBy: { permissionId: 'asc' } } },
        });
        break;
      case 'CpsBatch':
        // Submit targets a batch; generate targets a merchant and re-reads the due items when run.
        if (!resourceId || payload['batchId'] === undefined) return null;
        state = await this.prisma.cpsBatch.findUnique({ where: { id: resourceId }, select: { status: true, updatedAt: true } });
        break;
      default:
        return null;
    }
    return createHash('sha256').update(JSON.stringify(state ?? 'missing')).digest('hex').slice(0, 32);
  }

  private async isOwnerRole(roleNameOrId: string): Promise<boolean> {
    if (roleNameOrId.toUpperCase() === 'OWNER') return true;
    const role = await this.prisma.systemRole.findUnique({ where: { id: roleNameOrId }, select: { name: true } });
    return role?.name.toUpperCase() === 'OWNER';
  }

  /** Performs the approved action and records the outcome on the request (never re-run). */
  private async execute(id: string, action: string, payload: Prisma.JsonValue, ctx: ExecutionContext) {
    const executor = this.executors.get(action);
    let executionResult: Prisma.InputJsonValue | undefined;
    let executionError: string | undefined;
    try {
      if (!executor) throw new Error(`No executor registered for ${action}`);
      const result = await executor(payload as Record<string, unknown>, ctx);
      executionResult = JSON.parse(JSON.stringify(result ?? null)) as Prisma.InputJsonValue;
    } catch (err) {
      executionError = ((err as { response?: { message?: unknown } }).response?.message as string | undefined)
        ?.toString() ?? (err as Error).message;
      this.logger.error(`Approved action ${id} (${action}) failed: ${executionError}`);
    }
    await this.prisma.approvalRequest.update({
      where: { id },
      data: { executedAt: new Date(), executionResult: executionResult ?? Prisma.JsonNull, executionError: executionError?.slice(0, 2000) ?? null },
    });
    return this.present(await this.findOne(id));
  }

  /** Never echo secrets that executors may return (e.g. password hashes in user payloads). */
  private present<T extends { payload: Prisma.JsonValue }>(req: T): T {
    const payload = req.payload as Record<string, unknown> | null;
    if (payload && typeof payload === 'object' && 'passwordHash' in payload) {
      return { ...req, payload: { ...payload, passwordHash: '••••••••' } };
    }
    return req;
  }

  private include() {
    return {
      requester: { select: { id: true, name: true, email: true } },
      reviewer: { select: { id: true, name: true, email: true } },
    };
  }
}
