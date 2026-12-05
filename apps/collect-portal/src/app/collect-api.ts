import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { CanActivateFn, Router } from '@angular/router';
import { firstValueFrom, timeout } from 'rxjs';

export interface Membership { role: 'OWNER' | 'ADMIN' | 'OPERATOR' | 'VIEWER'; organization: { id: string; name: string; code: string } }
export interface Session { id: string; email: string; memberships: Membership[] }
export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }
export interface Customer { id: string; organizationId: string; email: string; name: string | null; phoneNumber: string | null }
export interface Biller { id: string; name: string; defaultCurrency: string }
export interface Payment { id: string; transactPaymentId: string; amount: number; currency: string; status: string; rail: string; pspReference: string | null; occurredAt: string }
export interface Bill { id: string; organizationId: string; externalBillId: string; amount: number; currency: string; status: string; description: string | null; collectionRail: string | null; paymentProjections: Payment[]; customer?: Customer | null; biller?: Biller }

export function errorMessage(error: unknown): string {
  if (error instanceof HttpErrorResponse) {
    if (error.status === 401) return 'Your session has expired. Please sign in again.';
    if (error.status === 403 || error.status === 404) return 'This record is unavailable or you no longer have access.';
    if (error.status === 409) return 'That reference is already in use. Please choose another.';
    if (error.status === 400) return 'Check the entered values and try again.';
  }
  return 'We could not complete the request. Please try again.';
}

@Injectable({ providedIn: 'root' })
export class CollectApi {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly session = signal<Session | null>(null);
  private token = sessionStorage.getItem('collect.session');
  private generation = 0;

  async login(email: string, password: string) {
    this.clear();
    const result = await firstValueFrom(this.http.post<{ accessToken: string }>('/api/auth/login', { email, password }).pipe(timeout(15000)));
    this.token = result.accessToken;
    sessionStorage.setItem('collect.session', result.accessToken);
    await this.loadSession();
  }

  async loadSession() {
    if (!this.token) throw new Error('Sign in required');
    const generation = this.generation;
    const session = await this.get<Session>('/auth/me');
    if (generation !== this.generation) throw new Error('Session changed');
    this.session.set(session);
    return session;
  }

  clear() { this.generation++; this.token = null; this.session.set(null); sessionStorage.removeItem('collect.session'); }
  logout() { this.clear(); void this.router.navigateByUrl('/login'); }
  membership(id: string) { return this.session()?.memberships.find(m => m.organization.id === id); }
  canWrite(id: string) { return ['OWNER', 'ADMIN', 'OPERATOR'].includes(this.membership(id)?.role ?? ''); }
  get<T>(path: string) { return this.request<T>('GET', path); }
  post<T>(path: string, body: unknown) { return this.request<T>('POST', path, body); }

  private async request<T>(method: string, path: string, body?: unknown): Promise<T> {
    if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Invalid API path');
    const token = this.token;
    try {
      return await firstValueFrom(this.http.request<T>(method, `/api${path}`, {
        body, headers: token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : undefined,
      }).pipe(timeout(15000)));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401 && token === this.token) {
        this.clear();
        void this.router.navigate(['/login'], { queryParams: { expired: '1' } });
      }
      throw error;
    }
  }
}

export const sessionGuard: CanActivateFn = async () => {
  const api = inject(CollectApi), router = inject(Router);
  try { await api.loadSession(); return true; }
  catch { return router.createUrlTree(['/login']); }
};
