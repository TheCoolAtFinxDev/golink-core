import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  CaseDecision,
  DocumentRequirement,
  DocumentStatus,
  KybEntityType,
  KycCase,
  KycCaseStatus,
  KycDocumentType,
  PagedResult,
  VerificationTier,
} from '../models/vetx.models';

@Injectable({ providedIn: 'root' })
export class ClientPortalService {
  private readonly http = inject(HttpClient);

  listCases(params: { status?: KycCaseStatus; page?: number } = {}): Promise<PagedResult<KycCase>> {
    const query = new URLSearchParams();
    if (params.status) query.set('status', params.status);
    if (params.page) query.set('page', String(params.page));
    const qs = query.toString();
    return firstValueFrom(this.http.get<PagedResult<KycCase>>(`/api/client-portal/kyc-cases${qs ? `?${qs}` : ''}`));
  }

  getCase(id: string): Promise<KycCase> {
    return firstValueFrom(this.http.get<KycCase>(`/api/client-portal/kyc-cases/${id}`));
  }

  listRequirements(entityType?: KybEntityType): Promise<DocumentRequirement[]> {
    const qs = entityType ? `?entityType=${entityType}` : '';
    return firstValueFrom(this.http.get<DocumentRequirement[]>(`/api/client-portal/document-requirements${qs}`));
  }

  submitDocument(caseId: string, documentType: KycDocumentType, fileRef: string, notes?: string) {
    return firstValueFrom(this.http.post(`/api/client-portal/kyc-cases/${caseId}/documents/${documentType}`, { fileRef, notes }));
  }

  listTiers(): Promise<VerificationTier[]> {
    return firstValueFrom(this.http.get<VerificationTier[]>('/api/client-portal/verification-tiers'));
  }

  reviewDocument(caseId: string, documentType: KycDocumentType, status: Extract<DocumentStatus, 'VERIFIED' | 'REJECTED'>, notes?: string) {
    return firstValueFrom(this.http.post(`/api/client-portal/kyc-cases/${caseId}/documents/${documentType}/review`, { status, notes }));
  }

  decide(caseId: string, decision: CaseDecision, reason?: string, riskScore?: number) {
    return firstValueFrom(this.http.post(`/api/client-portal/kyc-cases/${caseId}/decision`, { decision, reason, riskScore }));
  }
}
