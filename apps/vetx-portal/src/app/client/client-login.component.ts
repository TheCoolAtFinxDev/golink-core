import { Component, inject, signal } from '@angular/core';
import { ClientAuthService } from '../core/auth/client-auth.service';

@Component({
  standalone: true,
  selector: 'app-client-login',
  template: `
    <div class="center-page">
      <div class="auth-card">
        <h2>Golink VetX</h2>
        <p class="muted" style="margin-top: 0; margin-bottom: 1.5rem;">Client dashboard sign in</p>
        <button class="btn btn-primary" style="width: 100%;" [disabled]="loading()" (click)="start()">
          {{ loading() ? 'Redirecting…' : 'Sign in with Golink Identity' }}
        </button>
      </div>
    </div>
  `,
})
export class ClientLoginComponent {
  private readonly auth = inject(ClientAuthService);
  loading = signal(false);

  async start(): Promise<void> {
    this.loading.set(true);
    await this.auth.startLogin();
  }
}
