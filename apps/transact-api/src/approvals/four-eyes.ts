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
