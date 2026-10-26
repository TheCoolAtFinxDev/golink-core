import type {
  ChecklistItem,
  CreateKycCaseInput,
  DecideKycCaseInput,
  KycCaseDecision,
  RequirementLevel,
  UpsertVerificationTierInput,
  VerificationTier,
  DocumentRequirement,
  KybEntityType,
  KycCase,
  KycCaseDocument,
  KycDocumentType,
  ListKycCasesParams,
  ListKycCasesResult,
  UpsertDocumentRequirementInput,
  CreateWebhookEndpointInput,
  ListWebhookDeliveriesResult,
  UpdateWebhookEndpointInput,
  WebhookDelivery,
  WebhookDeliveryStatus,
  WebhookEndpoint,
  WebhookEndpointWithSecret,
} from './types.js';

export interface VetxClientOptions {
  baseUrl: string;
  apiKey: string;
}

export class VetxClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown,
  ) {
    super(message);
    this.name = 'VetxClientError';
  }
}

/**
 * Thin HTTP client for Golink VetX. Callers (Transact, Collect) authenticate
 * with their own VetX API key — VetX never needs to know about their internal
 * customer/merchant models, only the caller-supplied `externalRef`/`subject`.
 */
export class VetxClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(options: VetxClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, '');
    this.apiKey = options.apiKey;
  }

  createKycCase(input: CreateKycCaseInput): Promise<KycCase> {
    return this.request('POST', '/api/kyc-cases', input);
  }

  getKycCase(id: string): Promise<KycCase> {
    return this.request('GET', `/api/kyc-cases/${encodeURIComponent(id)}`);
  }

  listKycCases(params: ListKycCasesParams = {}): Promise<ListKycCasesResult> {
    const query = new URLSearchParams();
    if (params.externalRef) query.set('externalRef', params.externalRef);
    if (params.status) query.set('status', params.status);
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return this.request('GET', `/api/kyc-cases${qs ? `?${qs}` : ''}`);
  }

  submitDocument(
    caseId: string,
    documentType: KycDocumentType,
    input: { fileRef?: string; notes?: string } = {},
  ): Promise<KycCaseDocument> {
    return this.request(
      'POST',
      `/api/kyc-cases/${encodeURIComponent(caseId)}/documents/${documentType}`,
      input,
    );
  }

  reviewDocument(
    caseId: string,
    documentType: KycDocumentType,
    input: { status: 'VERIFIED' | 'REJECTED'; notes?: string },
  ): Promise<KycCaseDocument> {
    return this.request(
      'PATCH',
      `/api/kyc-cases/${encodeURIComponent(caseId)}/documents/${documentType}`,
      input,
    );
  }

  upsertDocumentRequirement(
    input: UpsertDocumentRequirementInput,
  ): Promise<DocumentRequirement> {
    return this.request('POST', '/api/document-requirements', input);
  }

  listDocumentRequirements(
    entityType?: KybEntityType,
  ): Promise<DocumentRequirement[]> {
    const qs = entityType ? `?entityType=${entityType}` : '';
    return this.request('GET', `/api/document-requirements${qs}`);
  }

  /**
   * Record APPROVE / REJECT / MANUAL_REVIEW. APPROVE fails with a 409
   * VetxClientError (body.blocking lists the documents) while any
   * MANDATORY_BLOCKING document is not VERIFIED.
   */
  decideKycCase(
    caseId: string,
    input: DecideKycCaseInput,
  ): Promise<KycCase & { decision: KycCaseDecision }> {
    return this.request(
      'POST',
      `/api/kyc-cases/${encodeURIComponent(caseId)}/decision`,
      input,
    );
  }

  changeKycCaseTier(caseId: string, tierCode: string): Promise<KycCase> {
    return this.request(
      'PATCH',
      `/api/kyc-cases/${encodeURIComponent(caseId)}/tier`,
      { tierCode },
    );
  }

  upsertVerificationTier(
    input: UpsertVerificationTierInput,
  ): Promise<VerificationTier> {
    return this.request('POST', '/api/verification-tiers', input);
  }

  listVerificationTiers(): Promise<VerificationTier[]> {
    return this.request('GET', '/api/verification-tiers');
  }

  deleteVerificationTier(id: string): Promise<{ id: string; deleted: true }> {
    return this.request(
      'DELETE',
      `/api/verification-tiers/${encodeURIComponent(id)}`,
    );
  }

  setRequirementTierLevel(
    requirementId: string,
    tierId: string,
    level: RequirementLevel,
  ): Promise<DocumentRequirement> {
    return this.request(
      'PUT',
      `/api/document-requirements/${encodeURIComponent(requirementId)}/tier-levels/${encodeURIComponent(tierId)}`,
      { level },
    );
  }

  clearRequirementTierLevel(
    requirementId: string,
    tierId: string,
  ): Promise<DocumentRequirement> {
    return this.request(
      'DELETE',
      `/api/document-requirements/${encodeURIComponent(requirementId)}/tier-levels/${encodeURIComponent(tierId)}`,
    );
  }

  /** Preview the checklist a new case would get for this entity type and tier. */
  previewChecklist(
    entityType: KybEntityType,
    tierCode?: string,
  ): Promise<ChecklistItem[]> {
    const query = new URLSearchParams({ entityType });
    if (tierCode) query.set('tierCode', tierCode);
    return this.request('GET', `/api/document-requirements/checklist?${query}`);
  }

  createWebhookEndpoint(
    input: CreateWebhookEndpointInput,
  ): Promise<WebhookEndpointWithSecret> {
    return this.request('POST', '/api/webhook-endpoints', input);
  }

  listWebhookEndpoints(): Promise<WebhookEndpoint[]> {
    return this.request('GET', '/api/webhook-endpoints');
  }

  updateWebhookEndpoint(
    id: string,
    input: UpdateWebhookEndpointInput,
  ): Promise<WebhookEndpoint> {
    return this.request(
      'PATCH',
      `/api/webhook-endpoints/${encodeURIComponent(id)}`,
      input,
    );
  }

  deleteWebhookEndpoint(id: string): Promise<{ id: string; deleted: true }> {
    return this.request(
      'DELETE',
      `/api/webhook-endpoints/${encodeURIComponent(id)}`,
    );
  }

  rotateWebhookSecret(id: string): Promise<WebhookEndpointWithSecret> {
    return this.request(
      'POST',
      `/api/webhook-endpoints/${encodeURIComponent(id)}/rotate-secret`,
    );
  }

  sendTestWebhook(id: string): Promise<WebhookDelivery> {
    return this.request(
      'POST',
      `/api/webhook-endpoints/${encodeURIComponent(id)}/test`,
    );
  }

  listWebhookDeliveries(
    id: string,
    params: {
      status?: WebhookDeliveryStatus;
      page?: number;
      pageSize?: number;
    } = {},
  ): Promise<ListWebhookDeliveriesResult> {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return this.request(
      'GET',
      `/api/webhook-endpoints/${encodeURIComponent(id)}/deliveries${qs ? `?${qs}` : ''}`,
    );
  }

  redeliverWebhook(id: string, deliveryId: string): Promise<WebhookDelivery> {
    return this.request(
      'POST',
      `/api/webhook-endpoints/${encodeURIComponent(id)}/deliveries/${encodeURIComponent(deliveryId)}/redeliver`,
    );
  }

  private async request<T>(
    method: string,
    path: string,
    body?: unknown,
  ): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': this.apiKey,
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    const payload = await res.json().catch(() => undefined);
    if (!res.ok) {
      throw new VetxClientError(
        `VetX request failed: ${method} ${path} (${res.status})`,
        res.status,
        payload,
      );
    }
    return payload as T;
  }
}
