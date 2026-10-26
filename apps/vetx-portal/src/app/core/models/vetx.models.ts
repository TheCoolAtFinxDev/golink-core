export type VetxClientType = 'INTERNAL' | 'EXTERNAL';

export interface VetxClientSummary {
  id: string;
  name: string;
  type: VetxClientType;
  isActive: boolean;
  lastUsedAt: string | null;
  createdAt: string;
}

export type KybEntityType = 'INDIVIDUAL' | 'SOLE_TRADER' | 'COMPANY' | 'TRUST' | 'PARTNERSHIP';

export type KycDocumentType =
  | 'ID_OR_PASSPORT'
  | 'RESIDENT_WORK_PERMIT'
  | 'TRADERS_LICENSE'
  | 'TAX_CLEARANCE'
  | 'BANK_STATEMENTS'
  | 'PROOF_OF_TRADING_ADDRESS'
  | 'PROOF_OF_RESIDENTIAL_ADDRESS'
  | 'COMPANY_EXTRACT'
  | 'CERTIFICATE_OF_INCORPORATION'
  | 'BOARD_RESOLUTION'
  | 'TRUST_DEED'
  | 'TRUSTEE_RESOLUTION'
  | 'PARTNERSHIP_AGREEMENT'
  | 'SELFIE'
  | 'PROOF_OF_INCOME';

export type DocumentStatus = 'REQUIRED' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED';

export type RequirementLevel = 'NOT_REQUIRED' | 'OPTIONAL' | 'MANDATORY_NON_BLOCKING' | 'MANDATORY_BLOCKING';

export const REQUIREMENT_LEVEL_LABELS: Record<RequirementLevel, string> = {
  NOT_REQUIRED: 'Not required',
  OPTIONAL: 'Optional',
  MANDATORY_NON_BLOCKING: 'Mandatory (non-blocking)',
  MANDATORY_BLOCKING: 'Mandatory (blocking)',
};

export type CaseDecision = 'APPROVE' | 'REJECT' | 'MANUAL_REVIEW';

export interface VerificationTier {
  id: string;
  code: string;
  name: string;
  rank: number;
  description?: string | null;
}

export type KycCaseStatus = 'DRAFT' | 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
export type KycDecisionStatus = 'UNKNOWN' | 'APPROVE' | 'REJECT' | 'MANUAL_REVIEW';
export type KycSubjectType = 'INDIVIDUAL' | 'BUSINESS';

export interface KycCaseDocument {
  id: string;
  kycCaseId: string;
  documentType: KycDocumentType;
  level: RequirementLevel;
  label: string | null;
  status: DocumentStatus;
  fileRef: string | null;
  notes: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
}

export interface KycCase {
  id: string;
  clientId: string;
  client?: { id: string; name: string };
  externalRef: string | null;
  subjectType: KycSubjectType;
  kybEntityType: KybEntityType | null;
  tier?: VerificationTier | null;
  verificationType: string;
  provider: string;
  status: KycCaseStatus;
  decisionStatus: KycDecisionStatus;
  subject: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  documents?: KycCaseDocument[];
  decisions?: KycCaseDecision[];
  riskScore?: number | null;
  completedAt?: string | null;
}

export interface KycCaseDecision {
  id: string;
  decision: CaseDecision;
  reason: string | null;
  actorType: 'CLIENT_API' | 'CLIENT_USER' | 'STAFF' | 'SYSTEM';
  actorId: string | null;
  riskScore: number | null;
  outstanding: { documentType: KycDocumentType; label: string | null }[] | null;
  createdAt: string;
}

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DocumentRequirement {
  id: string;
  clientId: string;
  entityType: KybEntityType;
  documentType: KycDocumentType;
  label: string;
  description: string | null;
  level: RequirementLevel;
  tierLevels: { tierId: string; level: RequirementLevel; tier: { code: string; name: string; rank: number } }[];
}

export type VetxUserRole = 'ADMIN' | 'VIEWER';

export interface ClientAuthUser {
  id: string;
  clientId: string;
  email: string;
  name: string;
  role: VetxUserRole;
}

export interface InviteResult {
  vetxUserId: string;
  email: string;
  inviteToken: string;
  inviteUrl: string;
  expiresAt: string;
}
