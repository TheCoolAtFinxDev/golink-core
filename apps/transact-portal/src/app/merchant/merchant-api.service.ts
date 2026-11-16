import { Injectable } from '@angular/core';
import { HttpBackend, HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { MerchantSessionService, MerchantSessionUser } from './merchant-session.service';

export interface MerchantMe extends MerchantSessionUser {
  name: string;
  merchant: { name: string; slug: string; status: 'ACTIVE' | 'SUSPENDED'; kybStatus: string };
}

/**
 * HTTP client for the merchant area. Built on HttpBackend so the staff
 * portal's global interceptors (staff token, staff logout on 401) never run
 * for merchant calls; this attaches the merchant session token instead.
 */
@Injectable({ providedIn: 'root' })
export class MerchantApiService {
  private readonly http: HttpClient;

  constructor(
    backend: HttpBackend,
    private readonly session: MerchantSessionService,
    private readonly router: Router,
  ) {
    this.http = new HttpClient(backend);
  }

  authorizeUrl(codeChallenge: string, nonce: string): Observable<{ url: string }> {
    return this.http.get<{ url: string }>('/api/merchant-auth/oidc/authorize-url', { params: { codeChallenge, nonce } });
  }

  completeSignIn(code: string, state: string, codeVerifier: string): Observable<{ token: string; user: MerchantSessionUser }> {
    return this.http.post<{ token: string; user: MerchantSessionUser }>('/api/merchant-auth/oidc/callback', { code, state, codeVerifier });
  }

  acceptInvite(token: string): Observable<{ ok: true; email: string }> {
    return this.http.post<{ ok: true; email: string }>('/api/merchant-auth/accept-invite', { token });
  }

  me(): Observable<MerchantMe> {
    return this.get<MerchantMe>('/api/merchant-auth/me');
  }

  get<T>(url: string, params?: Record<string, string | number>): Observable<T> {
    return this.http.get<T>(url, { headers: this.auth(), params }).pipe(catchError((e) => this.onError(e)));
  }

  post<T>(url: string, body: unknown = {}): Observable<T> {
    return this.http.post<T>(url, body, { headers: this.auth() }).pipe(catchError((e) => this.onError(e)));
  }

  patch<T>(url: string, body: unknown = {}): Observable<T> {
    return this.http.patch<T>(url, body, { headers: this.auth() }).pipe(catchError((e) => this.onError(e)));
  }

  delete<T>(url: string): Observable<T> {
    return this.http.delete<T>(url, { headers: this.auth() }).pipe(catchError((e) => this.onError(e)));
  }

  /** Download as text (CSV export) with the merchant token. */
  getText(url: string, params?: Record<string, string>): Observable<string> {
    return this.http.get(url, { headers: this.auth(), params, responseType: 'text' }).pipe(catchError((e) => this.onError(e)));
  }

  private auth(): HttpHeaders {
    const token = this.session.token;
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  private onError(err: HttpErrorResponse) {
    if (err.status === 401) {
      this.session.clear();
      this.router.navigate(['/merchant/login'], { queryParams: { expired: 1 } });
    }
    return throwError(() => err);
  }
}

/** Human-readable message from an API error. */
export function apiErrorMessage(err: unknown, fallback: string): string {
  if (!(err instanceof HttpErrorResponse)) return fallback;
  const msg = err.error?.message;
  return Array.isArray(msg) ? msg.join(', ') : typeof msg === 'string' ? msg : fallback;
}
