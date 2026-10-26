import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ClientAuthService } from '../core/auth/client-auth.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-client-callback',
  template: `
    <div class="center-page">
      <div class="auth-card" style="text-align: center;">
        @if (error()) {
          <p class="error-text">{{ error() }}</p>
          <a routerLink="/client/login" class="btn">Back to sign in</a>
        } @else {
          <p class="muted">Completing sign in…</p>
        }
      </div>
    </div>
  `,
})
export class ClientCallbackComponent {
  private readonly auth = inject(ClientAuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  error = signal<string | null>(null);

  constructor() {
    this.run();
  }

  private async run(): Promise<void> {
    const params = this.route.snapshot.queryParamMap;
    const code = params.get('code');
    const state = params.get('state');
    if (!code || !state) {
      this.error.set('Missing sign-in parameters — please try again.');
      return;
    }
    try {
      await this.auth.handleCallback(code, state);
      this.router.navigateByUrl('/client/kyc-cases');
    } catch {
      this.error.set('Sign in failed — no active VetX account for this Golink Identity, or the link expired.');
    }
  }
}
