import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { ClientAuthUser, InviteResult, VetxUserRole } from '../models/vetx.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class ClientAuthService {
  private readonly http = inject(HttpClient);
  private readonly tokens = inject(TokenStorageService);
  private readonly router = inject(Router);

  readonly isAuthenticated = signal(!!this.tokens.getClientToken());
  readonly currentUser = signal<ClientAuthUser | null>(null);

  async startLogin(): Promise<void> {
    const res = await firstValueFrom(this.http.get<{ url: string }>('/api/client-auth/oidc/authorize-url'));
    window.location.href = res.url;
  }

  async handleCallback(code: string, state: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{ token: string; user: ClientAuthUser }>('/api/client-auth/oidc/callback', { code, state }),
    );
    this.tokens.setClientToken(res.token);
    this.currentUser.set(res.user);
    this.isAuthenticated.set(true);
  }

  acceptInvite(token: string): Promise<{ ok: boolean; email: string }> {
    return firstValueFrom(this.http.post<{ ok: boolean; email: string }>('/api/client-auth/accept-invite', { token }));
  }

  async loadMe(): Promise<ClientAuthUser> {
    const user = await firstValueFrom(this.http.get<ClientAuthUser>('/api/client-auth/me'));
    this.currentUser.set(user);
    return user;
  }

  inviteTeammate(email: string, name: string, role: VetxUserRole): Promise<InviteResult> {
    return firstValueFrom(this.http.post<InviteResult>('/api/client-auth/invite', { email, name, role }));
  }

  logout(): void {
    this.tokens.clearClientToken();
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.router.navigateByUrl('/client/login');
  }
}
