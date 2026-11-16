import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MerchantApiService } from './merchant-api.service';

export interface TeamMember {
  id: string;
  email: string;
  name: string;
  role: 'ADMIN' | 'VIEWER';
  status: 'PENDING' | 'ACTIVE' | 'DISABLED';
  inviteExpiresAt: string | null;
  createdAt: string;
}

export interface InviteResult {
  merchantUserId: string;
  email: string;
  inviteUrl: string;
  expiresAt: string;
}

@Injectable({ providedIn: 'root' })
export class MerchantTeamService {
  private readonly api = inject(MerchantApiService);

  list(): Observable<TeamMember[]> {
    return this.api.get<TeamMember[]>('/api/merchant-portal/team');
  }

  invite(email: string, name: string, role: 'ADMIN' | 'VIEWER'): Observable<InviteResult> {
    return this.api.post<InviteResult>('/api/merchant-portal/team/invite', { email, name, role });
  }

  update(id: string, change: { role?: 'ADMIN' | 'VIEWER'; status?: 'ACTIVE' | 'DISABLED' }): Observable<TeamMember> {
    return this.api.patch<TeamMember>(`/api/merchant-portal/team/${encodeURIComponent(id)}`, change);
  }
}
