import type { KycCaseStatus } from '@golink-suite/vetx-client';
import type { MerchantKybStatus } from '../../generated/prisma';

export const FINAL_KYB_STATUSES: MerchantKybStatus[] = ['APPROVED', 'REJECTED'];

/** VetX case status → Transact merchant KYB status. */
export function kybStatusFromCase(status: KycCaseStatus): MerchantKybStatus {
  switch (status) {
    case 'APPROVED':
      return 'APPROVED';
    case 'REJECTED':
    case 'EXPIRED':
      return 'REJECTED';
    case 'IN_REVIEW':
      return 'IN_REVIEW';
    default:
      return 'PENDING';
  }
}
