import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class StaffAuthService {
  private readonly http = inject(HttpClient);
  private readonly tokens = inject(TokenStorageService);
  private readonly router = inject(Router);

  readonly isAuthenticated = signal(!!this.tokens.getStaffToken());

  async login(email: string, password: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<{ accessToken: string }>('/api/staff-auth/login', { email, password }),
    );
    this.tokens.setStaffToken(res.accessToken);
    this.isAuthenticated.set(true);
  }

  logout(): void {
    this.tokens.clearStaffToken();
    this.isAuthenticated.set(false);
    this.router.navigateByUrl('/admin/login');
  }
}
