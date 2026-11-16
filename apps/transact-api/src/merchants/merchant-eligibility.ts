import { ForbiddenException } from '@nestjs/common';
import type { MerchantKybStatus, MerchantStatus } from '../../generated/prisma';

// KYB is enforced everywhere by default — including the sandbox, which is the
// environment promoted to production (paired with the test VetX). Set
// KYB_ENFORCEMENT=off only for a throwaway local setup with no VetX. Read per
// call (not at import) so tests can toggle it.
export const kybEnforced = () => process.env['KYB_ENFORCEMENT'] !== 'off';

/** Prisma `where` fragment for merchants allowed to take live payments. */
export const eligibleMerchantWhere = () =>
  kybEnforced() ? { status: 'ACTIVE' as const, kybStatus: 'APPROVED' as const } : { status: 'ACTIVE' as const };

/**
 * Throws if this merchant may not take new live payments: suspended, or (unless
 * KYB_ENFORCEMENT=off) not KYB-approved in VetX. Refunds deliberately don't call this —
 * money going back to a payer is never blocked.
 */
export function assertMerchantCanTransact(
  merchant: { id: string; status: MerchantStatus; kybStatus: MerchantKybStatus } | null,
): void {
  if (!merchant) throw new ForbiddenException('Merchant not found');
  if (merchant.status !== 'ACTIVE') {
    throw new ForbiddenException(`Merchant ${merchant.id} is suspended and cannot take payments`);
  }
  if (kybEnforced() && merchant.kybStatus !== 'APPROVED') {
    throw new ForbiddenException(
      `Merchant ${merchant.id} cannot take live payments until KYB is approved (current KYB status: ${merchant.kybStatus})`,
    );
  }
}
