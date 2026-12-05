import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StaffAuthService } from '../core/auth/staff-auth.service';

@Component({
  standalone: true,
  imports: [FormsModule],
  selector: 'app-staff-login',
  template: `
    <div class="center-page">
      <div class="auth-card">
        <h2>Golink VetX</h2>
        <p class="muted" style="margin-top: 0; margin-bottom: 1.5rem;">Staff admin sign in</p>

        <form (ngSubmit)="submit()">
          <div class="field">
            <label for="staff-email">Email</label>
            <input id="staff-email" type="email" name="email" [(ngModel)]="email" required autocomplete="username" />
          </div>
          <div class="field">
            <label for="staff-password">Password</label>
            <input id="staff-password" type="password" name="password" [(ngModel)]="password" required autocomplete="current-password" />
          </div>
          @if (error()) {
            <p class="error-text">{{ error() }}</p>
          }
          <button type="submit" class="btn btn-primary" style="width: 100%;" [disabled]="loading()">
            {{ loading() ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>
      </div>
    </div>
  `,
})
export class StaffLoginComponent {
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);

  email = '';
  password = '';
  loading = signal(false);
  error = signal<string | null>(null);

  async submit(): Promise<void> {
    this.error.set(null);
    this.loading.set(true);
    try {
      await this.auth.login(this.email, this.password);
      this.router.navigateByUrl('/admin/clients');
    } catch {
      this.error.set('Invalid email or password');
    } finally {
      this.loading.set(false);
    }
  }
}
