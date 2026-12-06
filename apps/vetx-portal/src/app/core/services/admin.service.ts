import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import {
  CaseDecision,
  DocumentStatus,
  InviteResult,
  KycCase,
  KycCaseStatus,
  KycDocumentType,
  PagedResult,
  VetxClientSummary,
  VetxClientType,
  VetxUserRole,
} from '../models/vetx.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);

  listClients(): Promise<VetxClientSummary[]> {
    return firstValueFrom(this.http.get<VetxClientSummary[]>('/api/admin/clients'));
  }

  getClient(id: string): Promise<VetxClientSummary> {
    return firstValueFrom(this.http.get<VetxClientSummary>(`/api/admin/clients/${id}`));
  }

  createClient(name: string, type: VetxClientType): Promise<{ client: VetxClientSummary; apiKey: string }> {
    return firstValueFrom(this.http.post<{ client: VetxClientSummary; apiKey: string }>('/api/admin/clients', { name, type }));
  }

  rotateKey(id: string): Promise<{ client: VetxClientSummary; apiKey: string }> {
    return firstValueFrom(this.http.post<{ client: VetxClientSummary; apiKey: string }>(`/api/admin/clients/${id}/rotate-key`, {}));
  }

  inviteFirstUser(clientId: string, email: string, name: string, role: VetxUserRole): Promise<InviteResult> {
    return firstValueFrom(this.http.post<InviteResult>(`/api/admin/clients/${clientId}/invite`, { email, name, role }));
  }

  listCases(params: { clientId?: string; status?: KycCaseStatus; page?: number } = {}): Promise<PagedResult<KycCase>> {
    const query = new URLSearchParams();
    if (params.clientId) query.set('clientId', params.clientId);
    if (params.status) query.set('status', params.status);
    if (params.page) query.set('page', String(params.page));
    const qs = query.toString();
    return firstValueFrom(this.http.get<PagedResult<KycCase>>(`/api/admin/kyc-cases${qs ? `?${qs}` : ''}`));
  }

  getCase(id: string): Promise<KycCase> {
    return firstValueFrom(this.http.get<KycCase>(`/api/admin/kyc-cases/${id}`));
  }

  reviewDocument(caseId: string, documentType: KycDocumentType, status: Extract<DocumentStatus, 'VERIFIED' | 'REJECTED'>, notes?: string) {
    return firstValueFrom(this.http.patch(`/api/admin/kyc-cases/${caseId}/documents/${documentType}`, { status, notes }));
  }

  decide(caseId: string, decision: CaseDecision, reason?: string, riskScore?: number) {
    return firstValueFrom(this.http.post(`/api/admin/kyc-cases/${caseId}/decision`, { decision, reason, riskScore }));
  }
}
