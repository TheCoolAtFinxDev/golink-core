import { ApprovalRequest } from './portal-api.service';

/** Human names for approval actions (keys match the API's FourEyesActions). */
export const APPROVAL_ACTION_LABELS: Record<string, string> = {
  'cps.generate': 'Generate CPS file',
  'cps.generate.allow_duplicates': 'Generate CPS file — releasing flagged duplicates',
  'cps.submit': 'Upload CPS file to Nedbank',
  'payouts.run': 'Run payouts',
  'payments.retry': 'Retry payment',
  'payments.cancel': 'Cancel payment',
  'payments.refund': 'Refund payment',
  'merchants.psp_config.manage': 'Change rail settings',
  'merchants.suspend': 'Suspend merchant',
  'merchants.unsuspend': 'Reactivate merchant',
  'users.create': 'Create user',
  'users.update': 'Update user',
  'users.deactivate': 'Deactivate user',
  'users.membership.add': 'Add membership',
  'users.membership.update': 'Change membership',
  'users.membership.deactivate': 'Remove membership',
  'roles.create': 'Create role',
  'roles.update': 'Update role',
  'roles.permission.set': 'Grant permission / change 4-eyes flag',
  'roles.permission.remove': 'Remove permission from role',
};

export function approvalLabel(action: string): string {
  return APPROVAL_ACTION_LABELS[action] ?? action;
}

export interface QueuedResponse {
  queued: true;
  approvalRequest: ApprovalRequest;
}

export function isQueued(value: unknown): value is QueuedResponse {
  return !!value && typeof value === 'object' && (value as { queued?: unknown }).queued === true;
}

/** Message shown after an action was sent for a second approver. */
export function queuedMessage(value: QueuedResponse): string {
  return `${approvalLabel(value.approvalRequest.action)} is waiting for a second approver (see Approvals). ` +
    'It runs as soon as another administrator approves it.';
}

/** ErrorInterceptor rethrows the API message as a plain string; older call sites expect err.error.message. */
export function apiError(err: unknown, fallback: string): string {
  if (typeof err === 'string' && err) return err;
  const msg = (err as { error?: { message?: unknown } })?.error?.message;
  return (Array.isArray(msg) ? msg.join(', ') : (msg as string | undefined)) || fallback;
}
