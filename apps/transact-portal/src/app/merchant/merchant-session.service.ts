import { Injectable, signal } from '@angular/core';

export type MerchantRole = 'ADMIN' | 'VIEWER';

export interface MerchantSessionUser {
  id: string;
  merchantId: string;
  email: string;
  role: MerchantRole;
}

interface StoredSession {
  token: string;
  user: MerchantSessionUser;
  expiresAt: number;
}

// Kept apart from the staff session ('token' in sessionStorage): a merchant
// session must never be sent on staff calls, or the other way round.
const SESSION_KEY = 'glk_merchant_session';
const PENDING_LOGIN_KEY = 'glk_merchant_pending_login';

@Injectable({ providedIn: 'root' })
export class MerchantSessionService {
  readonly user = signal<MerchantSessionUser | null>(this.read()?.user ?? null);

  get token(): string | null {
    return this.read()?.token ?? null;
  }

  isActive(): boolean {
    return this.read() !== null;
  }

  start(token: string, user: MerchantSessionUser): void {
    const expiresAt = jwtExpiry(token);
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token, user, expiresAt } satisfies StoredSession));
    this.user.set(user);
  }

  clear(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.user.set(null);
  }

  /** Remaining session lifetime in ms (0 when signed out or expired). */
  remainingMs(): number {
    const s = this.read();
    return s ? Math.max(0, s.expiresAt - Date.now()) : 0;
  }

  savePendingLogin(pending: { verifier: string; nonce: string }): void {
    sessionStorage.setItem(PENDING_LOGIN_KEY, JSON.stringify(pending));
  }

  takePendingLogin(): { verifier: string; nonce: string } | null {
    const raw = sessionStorage.getItem(PENDING_LOGIN_KEY);
    sessionStorage.removeItem(PENDING_LOGIN_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  private read(): StoredSession | null {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw) as StoredSession;
      if (!s.token || !s.expiresAt || s.expiresAt <= Date.now()) {
        sessionStorage.removeItem(SESSION_KEY);
        return null;
      }
      return s;
    } catch {
      return null;
    }
  }
}

/** Expiry (ms) from the JWT's exp claim; the token is only decoded, never trusted for anything else. */
export function jwtExpiry(token: string): number {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp === 'number' ? payload.exp * 1000 : 0;
  } catch {
    return 0;
  }
}
