import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MerchantApiService, apiErrorMessage } from '../merchant-api.service';
import { MerchantSessionService } from '../merchant-session.service';

// Golink Identity redirects here (WSO2_REDIRECT_URI) with ?code&state.
@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-merchant-callback',
  template: `
    <div class="d-flex align-items-center justify-content-center min-vh-100 bg-light px-3">
      <div class="card shadow-sm border-0" style="max-width: 26rem; width: 100%">
        <div class="card-body p-4 text-center">
          @if (error()) {
            <h5 class="mb-2">Sign-in didn't complete</h5>
            <p class="text-muted">{{ error() }}</p>
            <a routerLink="/merchant/login" class="btn btn-primary">Try again</a>
          } @else {
            <div class="spinner-border text-primary mb-3" role="status"></div>
            <p class="text-muted mb-0">Signing you in…</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class MerchantCallbackComponent implements OnInit {
  private readonly api = inject(MerchantApiService);
  private readonly session = inject(MerchantSessionService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    const code = params.get('code');
    const state = params.get('state');
    const pending = this.session.takePendingLogin();

    if (params.get('error')) {
      this.error.set(params.get('error_description') ?? 'Golink Identity did not complete the sign-in.');
      return;
    }
    if (!code || !state || !pending) {
      this.error.set('This sign-in link is incomplete or was started in another browser.');
      return;
    }

    this.api.completeSignIn(code, state, pending.verifier).subscribe({
      next: ({ token, user }) => {
        this.session.start(token, user);
        this.router.navigate(['/merchant'], { replaceUrl: true });
      },
      error: (err) => this.error.set(apiErrorMessage(err, 'Sign-in failed.')),
    });
  }
}
