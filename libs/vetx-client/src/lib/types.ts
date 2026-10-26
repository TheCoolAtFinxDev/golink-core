export type KycSubjectType = 'INDIVIDUAL' | 'BUSINESS';

export type KycVerificationType =
  | 'IDENTITY'
  | 'DOCUMENT'
  | 'LIVENESS'
  | 'AML_SCREENING'
  | 'ADDRESS'
  | 'BUSINESS_VERIFICATION';

export type KycCaseStatus =
  | 'DRAFT'
  | 'PENDING'
  | 'IN_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'EXPIRED';

export type KycDecisionStatus =
  | 'UNKNOWN'
  | 'APPROVE'
  | 'REJECT'
  | 'MANUAL_REVIEW';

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

/** How a checklist item weighs on approval. Only MANDATORY_BLOCKING items gate APPROVE. */
export type RequirementLevel =
  | 'NOT_REQUIRED'
  | 'OPTIONAL'
  | 'MANDATORY_NON_BLOCKING'
  | 'MANDATORY_BLOCKING';

export type DecisionActorType =
  | 'CLIENT_API'
  | 'CLIENT_USER'
  | 'STAFF'
  | 'SYSTEM';

export interface VerificationTier {
  id: string;
  code: string;
  name: string;
  rank: number;
  description?: string | null;
}

export interface UpsertVerificationTierInput {
  code: string;
  name: string;
  rank: number;
  description?: string;
}

export interface KycCaseDocument {
  id: string;
  kycCaseId: string;
  documentType: KycDocumentType;
  /** Snapshot of the effective level for the case's tier. */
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
  externalRef: string | null;
  subjectType: KycSubjectType;
  kybEntityType: KybEntityType | null;
  tierId: string | null;
  tier?: VerificationTier | null;
  verificationType: KycVerificationType;
  provider: string;
  status: KycCaseStatus;
  decisionStatus: KycDecisionStatus;
  subject: Record<string, unknown>;
  riskScore: number | null;
  riskLabels: unknown;
  collectionFlowUrl: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  documents?: KycCaseDocument[];
  decisions?: KycCaseDecision[];
}

export interface OutstandingDocument {
  documentType: KycDocumentType;
  label: string | null;
  level: RequirementLevel;
  status: DocumentStatus;
}

export interface KycCaseDecision {
  id: string;
  kycCaseId: string;
  decision: Exclude<KycDecisionStatus, 'UNKNOWN'>;
  reason: string | null;
  actorType: DecisionActorType;
  actorId: string | null;
  tierId: string | null;
  riskScore: number | null;
  /** MANDATORY_NON_BLOCKING documents not VERIFIED when the decision was made. */
  outstanding: OutstandingDocument[] | null;
  createdAt: string;
}

export interface DecideKycCaseInput {
  decision: 'APPROVE' | 'REJECT' | 'MANUAL_REVIEW';
  /** Required when rejecting. */
  reason?: string;
  riskScore?: number;
}

export interface ChecklistItem {
  documentType: KycDocumentType;
  label: string;
  level: RequirementLevel;
}

export interface CreateKycCaseInput {
  subjectType: KycSubjectType;
  verificationType: KycVerificationType;
  subject: Record<string, unknown>;
  externalRef?: string;
  provider?: string;
  /** Required to attach a document checklist — selects which entity-type checklist to seed the case with. */
  kybEntityType?: KybEntityType;
  /** One of the caller's verification tier codes; selects per-tier requirement levels. */
  tierCode?: string;
}

export interface DocumentRequirement {
  id: string;
  clientId: string;
  entityType: KybEntityType;
  documentType: KycDocumentType;
  label: string;
  description: string | null;
  /** Default level, for cases without a tier and tiers without an override. */
  level: RequirementLevel;
  tierLevels: {
    tierId: string;
    level: RequirementLevel;
    tier: Pick<VerificationTier, 'code' | 'name' | 'rank'>;
  }[];
}

export interface UpsertDocumentRequirementInput {
  entityType: KybEntityType;
  documentType: KycDocumentType;
  label: string;
  description?: string;
  level?: RequirementLevel;
}

export interface ListKycCasesParams {
  externalRef?: string;
  status?: KycCaseStatus;
  page?: number;
  pageSize?: number;
}

export interface ListKycCasesResult {
  items: KycCase[];
  total: number;
  page: number;
  pageSize: number;
}

export type WebhookEventType =
  | 'kyc_case.created'
  | 'kyc_case.document_submitted'
  | 'kyc_case.document_reviewed'
  | 'kyc_case.tier_changed'
  | 'kyc_case.decided'
  | 'webhook.test';

export interface WebhookEndpoint {
  id: string;
  url: string;
  description: string | null;
  /** Empty means the endpoint receives every event. */
  events: WebhookEventType[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

/** Only returned by create and rotate-secret — store it, it is not shown again. */
export interface WebhookEndpointWithSecret extends WebhookEndpoint {
  secret: string;
}

export interface CreateWebhookEndpointInput {
  url: string;
  description?: string;
  events?: WebhookEventType[];
}

export interface UpdateWebhookEndpointInput {
  url?: string;
  description?: string;
  events?: WebhookEventType[];
  isActive?: boolean;
}

export type WebhookDeliveryStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED';

export interface WebhookDelivery {
  id: string;
  endpointId: string;
  eventId: string;
  eventType: WebhookEventType;
  payload: WebhookEvent;
  status: WebhookDeliveryStatus;
  attempts: number;
  nextAttemptAt: string;
  lastStatusCode: number | null;
  lastError: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export interface ListWebhookDeliveriesResult {
  items: WebhookDelivery[];
  total: number;
  page: number;
  pageSize: number;
}

/** The JSON body VetX POSTs to a webhook endpoint. */
export interface WebhookEvent<T = Record<string, unknown>> {
  /** Stable across retries of the same event — use it to de-duplicate. */
  id: string;
  type: WebhookEventType;
  createdAt: string;
  data: T;
}
