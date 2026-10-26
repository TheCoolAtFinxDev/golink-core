import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ClientAuthService } from '../core/auth/client-auth.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-accept-invite',
  template: `
    <div class="center-page">
      <div class="auth-card" style="text-align: center;">
        <h2>Golink VetX</h2>
        @if (done()) {
          <p>Your account is active. You can now sign in.</p>
          <a routerLink="/client/login" class="btn btn-primary" style="width: 100%;">Continue to sign in</a>
        } @else if (error()) {
          <p class="error-text">{{ error() }}</p>
        } @else {
          <p class="muted">Activating your account…</p>
        }
      </div>
    </div>
  `,
})
export class AcceptInviteComponent {
  private readonly auth = inject(ClientAuthService);
  private readonly route = inject(ActivatedRoute);

  done = signal(false);
  error = signal<string | null>(null);

  constructor() {
    this.run();
  }

  private async run(): Promise<void> {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error.set('Missing invite token.');
      return;
    }
    try {
      await this.auth.acceptInvite(token);
      this.done.set(true);
    } catch {
      this.error.set('This invite link is invalid or has expired.');
    }
  }
}
