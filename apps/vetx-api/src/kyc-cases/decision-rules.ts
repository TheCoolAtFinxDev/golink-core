import { DocumentStatus, KycCaseStatus, KycDecisionStatus, RequirementLevel } from '../../generated/prisma';
import type { KycDocumentType } from '../../generated/prisma';

// Cases in these states can still be worked on (documents, tier, decision).
// APPROVED / REJECTED / EXPIRED are final: re-verification is a new case.
export const OPEN_CASE_STATUSES: KycCaseStatus[] = [
  KycCaseStatus.DRAFT,
  KycCaseStatus.PENDING,
  KycCaseStatus.IN_REVIEW,
];

export const DECISION_TO_STATUS: Record<Exclude<KycDecisionStatus, 'UNKNOWN'>, KycCaseStatus> = {
  APPROVE: KycCaseStatus.APPROVED,
  REJECT: KycCaseStatus.REJECTED,
  MANUAL_REVIEW: KycCaseStatus.IN_REVIEW,
};

export interface OutstandingDocument {
  documentType: KycDocumentType;
  label: string | null;
  level: RequirementLevel;
  status: DocumentStatus;
}

export type DecisionEvaluation =
  | { allowed: true; outstanding: OutstandingDocument[] }
  | {
      allowed: false;
      reason: 'CASE_CLOSED' | 'BLOCKING_DOCUMENTS';
      blocking?: OutstandingDocument[];
    };

/**
 * Whether `decision` may be recorded on a case in `status` with these
 * checklist documents. Only APPROVE is gated by documents: every
 * MANDATORY_BLOCKING item must be VERIFIED. MANDATORY_NON_BLOCKING items
 * that aren't VERIFIED are returned as `outstanding` so the decision records
 * what was waived.
 */
export function evaluateDecision(
  status: KycCaseStatus,
  documents: OutstandingDocument[],
  decision: Exclude<KycDecisionStatus, 'UNKNOWN'>,
): DecisionEvaluation {
  if (!OPEN_CASE_STATUSES.includes(status)) return { allowed: false, reason: 'CASE_CLOSED' };

  const unverified = documents.filter((d) => d.status !== DocumentStatus.VERIFIED);
  if (decision === KycDecisionStatus.APPROVE) {
    const blocking = unverified.filter((d) => d.level === RequirementLevel.MANDATORY_BLOCKING);
    if (blocking.length) return { allowed: false, reason: 'BLOCKING_DOCUMENTS', blocking };
  }
  return {
    allowed: true,
    outstanding: unverified.filter((d) => d.level === RequirementLevel.MANDATORY_NON_BLOCKING),
  };
}
