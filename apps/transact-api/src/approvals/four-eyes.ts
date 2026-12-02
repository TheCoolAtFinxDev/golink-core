/**
 * Actions that always need a second person, whoever asks — super admins included. Anything that
 * moves money or changes who can do what. Other actions are gated only when the caller's role
 * flags the permission (RolePermission.requires4Eyes).
 */
export const FourEyesActions = {
  CPS_GENERATE: 'cps.generate',
  CPS_GENERATE_ALLOW_DUPLICATES: 'cps.generate.allow_duplicates',
  CPS_SUBMIT: 'cps.submit',
  PAYOUTS_RUN: 'payouts.run',
  PAYMENTS_RETRY: 'payments.retry',
  PAYMENTS_CANCEL: 'payments.cancel',
  PAYMENTS_REFUND: 'payments.refund',
  PSP_CONFIG: 'merchants.psp_config.manage',
  MERCHANT_SUSPEND: 'merchants.suspend',
  MERCHANT_UNSUSPEND: 'merchants.unsuspend',
  USER_CREATE: 'users.create',
  USER_UPDATE: 'users.update',
  USER_DEACTIVATE: 'users.deactivate',
  MEMBERSHIP_ADD: 'users.membership.add',
  MEMBERSHIP_UPDATE: 'users.membership.update',
  MEMBERSHIP_DEACTIVATE: 'users.membership.deactivate',
  ROLE_CREATE: 'roles.create',
  ROLE_UPDATE: 'roles.update',
  ROLE_PERMISSION_SET: 'roles.permission.set',
  ROLE_PERMISSION_REMOVE: 'roles.permission.remove',
} as const;

export const ALWAYS_FOUR_EYES: ReadonlySet<string> = new Set([
  FourEyesActions.CPS_GENERATE,
  FourEyesActions.CPS_GENERATE_ALLOW_DUPLICATES,
  FourEyesActions.CPS_SUBMIT,
  FourEyesActions.PAYOUTS_RUN,
  FourEyesActions.PAYMENTS_RETRY,
  FourEyesActions.PAYMENTS_REFUND,
  FourEyesActions.PSP_CONFIG,
  FourEyesActions.MERCHANT_SUSPEND,
  FourEyesActions.MERCHANT_UNSUSPEND,
  FourEyesActions.USER_CREATE,
  FourEyesActions.USER_UPDATE,
  FourEyesActions.USER_DEACTIVATE,
  FourEyesActions.MEMBERSHIP_ADD,
  FourEyesActions.MEMBERSHIP_UPDATE,
  FourEyesActions.MEMBERSHIP_DEACTIVATE,
  FourEyesActions.ROLE_CREATE,
  FourEyesActions.ROLE_UPDATE,
  FourEyesActions.ROLE_PERMISSION_SET,
  FourEyesActions.ROLE_PERMISSION_REMOVE,
]);

export interface ExecutionContext {
  requesterId: string;
  approverId?: string;
}

export type ApprovalExecutor = (payload: Record<string, unknown>, ctx: ExecutionContext) => Promise<unknown>;

/** Break-glass must be reviewed by another administrator within this window, or it is escalated. */
export const BREAK_GLASS_REVIEW_HOURS = 24;

/** Fewer than this many active super admins and approvals deadlock — so it is enforced. */
export const MIN_SUPER_ADMINS = 2;

const ROLE_ACTIONS: ReadonlySet<string> = new Set([
  FourEyesActions.ROLE_CREATE,
  FourEyesActions.ROLE_UPDATE,
  FourEyesActions.ROLE_PERMISSION_SET,
  FourEyesActions.ROLE_PERMISSION_REMOVE,
]);

/**
 * Requests that must never run on one person's say-so, even in an emergency: anything that
 * changes who can approve (super-admin rights, OWNER memberships) or what needs approving (roles
 * and their 4-eyes flags). Otherwise one admin could mint a second account, or switch the control
 * off, and approve themselves from then on. `isOwnerRole` resolves a role name or id.
 */
export async function breakGlassBlockedReason(
  action: string,
  payload: Record<string, unknown>,
  isOwnerRole: (roleNameOrId: string) => Promise<boolean>,
): Promise<string | null> {
  const dto = (payload['dto'] ?? {}) as Record<string, unknown>;
  if ((action === FourEyesActions.USER_CREATE || action === FourEyesActions.USER_UPDATE) && dto['isSuperAdmin'] !== undefined) {
    return 'Granting or removing super-admin rights always needs a second person — break-glass is not allowed';
  }
  const roles: string[] = [];
  if (action === FourEyesActions.MEMBERSHIP_ADD || action === FourEyesActions.MEMBERSHIP_UPDATE) {
    if (typeof dto['role'] === 'string') roles.push(dto['role']);
  }
  if (action === FourEyesActions.USER_CREATE || action === FourEyesActions.USER_UPDATE) {
    for (const m of (dto['memberships'] as Array<{ role?: string }> | undefined) ?? []) if (m.role) roles.push(m.role);
  }
  for (const r of roles) {
    if (await isOwnerRole(r)) return 'Granting OWNER always needs a second person — break-glass is not allowed';
  }
  if (ROLE_ACTIONS.has(action)) {
    return 'Changes to roles and approval rules always need a second person — break-glass is not allowed';
  }
  return null;
}
