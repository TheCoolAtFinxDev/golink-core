import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { MerchantApiService, apiErrorMessage } from '../merchant-api.service';
import { MerchantSessionService } from '../merchant-session.service';
import { randomToken, s256 } from '../pkce';

@Component({
  standalone: true,
  selector: 'app-merchant-login',
  template: `
    <div class="merchant-auth d-flex align-items-center justify-content-center min-vh-100 bg-light px-3">
      <div class="card shadow-sm border-0" style="max-width: 26rem; width: 100%">
        <div class="card-body p-4 p-md-5 text-center">
          <img src="assets/images/logo-dark.png" alt="Golink" height="28" class="mb-4" />
          <h4 class="mb-1">Merchant portal</h4>
          <p class="text-muted mb-4">Sign in with your Golink Identity account.</p>
          @if (expired) {
            <div class="alert alert-warning small text-start">Your session ended. Please sign in again.</div>
          }
          @if (error()) {
            <div class="alert alert-danger small text-start">{{ error() }}</div>
          }
          <button type="button" class="btn btn-primary w-100" [disabled]="busy()" (click)="signIn()">
            {{ busy() ? 'Redirecting…' : 'Sign in with Golink Identity' }}
          </button>
          <p class="text-muted small mt-4 mb-0">
            Don't have access? Ask your merchant administrator or Golink to invite you.
          </p>
        </div>
      </div>
    </div>
  `,
})
export class MerchantLoginComponent implements OnInit {
  private readonly api = inject(MerchantApiService);
  private readonly session = inject(MerchantSessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  expired = false;

  ngOnInit(): void {
    if (this.session.isActive()) {
      this.router.navigate(['/merchant']);
      return;
    }
    this.expired = this.route.snapshot.queryParamMap.has('expired');
  }

  async signIn(): Promise<void> {
    this.busy.set(true);
    this.error.set(null);
    const verifier = randomToken();
    const nonce = randomToken();
    this.session.savePendingLogin({ verifier, nonce });
    this.api.authorizeUrl(await s256(verifier), nonce).subscribe({
      next: ({ url }) => window.location.assign(url),
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Sign-in is unavailable right now.'));
        this.busy.set(false);
      },
    });
  }
}
