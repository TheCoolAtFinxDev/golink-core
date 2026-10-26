export type VetxClientType = 'INTERNAL' | 'EXTERNAL';

export interface VetxClientSummary {
  id: string;
  name: string;
  type: VetxClientType;
  isActive: boolean;
  lastUsedAt: string | null;
  createdAt: string;
}

export type KybEntityType = 'SOLE_TRADER' | 'COMPANY' | 'TRUST' | 'PARTNERSHIP';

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
  | 'PARTNERSHIP_AGREEMENT';

export type DocumentStatus = 'REQUIRED' | 'SUBMITTED' | 'VERIFIED' | 'REJECTED';

export type KycCaseStatus = 'DRAFT' | 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
export type KycDecisionStatus = 'UNKNOWN' | 'APPROVE' | 'REJECT' | 'MANUAL_REVIEW';
export type KycSubjectType = 'INDIVIDUAL' | 'BUSINESS';

export interface KycCaseDocument {
  id: string;
  kycCaseId: string;
  documentType: KycDocumentType;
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
  verificationType: string;
  provider: string;
  status: KycCaseStatus;
  decisionStatus: KycDecisionStatus;
  subject: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  documents?: KycCaseDocument[];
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
  isMandatory: boolean;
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
