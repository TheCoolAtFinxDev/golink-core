import { Injectable } from '@angular/core';

const STAFF_KEY = 'vetx_staff_token';
const CLIENT_KEY = 'vetx_client_token';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  getStaffToken(): string | null {
    return sessionStorage.getItem(STAFF_KEY);
  }

  setStaffToken(token: string): void {
    sessionStorage.setItem(STAFF_KEY, token);
  }

  clearStaffToken(): void {
    sessionStorage.removeItem(STAFF_KEY);
  }

  getClientToken(): string | null {
    return sessionStorage.getItem(CLIENT_KEY);
  }

  setClientToken(token: string): void {
    sessionStorage.setItem(CLIENT_KEY, token);
  }

  clearClientToken(): void {
    sessionStorage.removeItem(CLIENT_KEY);
  }
}
