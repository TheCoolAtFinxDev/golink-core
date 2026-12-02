import { BadRequestException, ForbiddenException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ApprovalStatus, Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { AuthUser } from '../auth/auth.types';
import { isPlatformUser } from '../auth/merchant-scope';
import { ALWAYS_FOUR_EYES, ApprovalExecutor, ExecutionContext } from './four-eyes';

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
    if (req.resourceType === 'SystemUser' && req.resourceId === actor.id) {
      throw new ForbiddenException('You cannot approve a change to your own account');
    }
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
    this.assertNotExpired(req);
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
