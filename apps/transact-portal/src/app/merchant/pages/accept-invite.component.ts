import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MerchantApiService, apiErrorMessage } from '../merchant-api.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-merchant-accept-invite',
  template: `
    <div class="d-flex align-items-center justify-content-center min-vh-100 bg-light px-3">
      <div class="card shadow-sm border-0" style="max-width: 28rem; width: 100%">
        <div class="card-body p-4 p-md-5 text-center">
          <img src="assets/images/logo-dark.png" alt="Golink" height="28" class="mb-4" />
          @if (state() === 'working') {
            <div class="spinner-border text-primary mb-3" role="status"></div>
            <p class="text-muted mb-0">Activating your access…</p>
          } @else if (state() === 'done') {
            <h5 class="mb-2">You're in</h5>
            <p class="text-muted">
              Access for <strong>{{ email() }}</strong> is active. Sign in with the Golink Identity account that uses this email.
            </p>
            <a routerLink="/merchant/login" class="btn btn-primary">Continue to sign in</a>
          } @else {
            <h5 class="mb-2">This invite can't be used</h5>
            <p class="text-muted">{{ error() }}</p>
            <p class="text-muted small mb-0">Ask whoever invited you to send a new link.</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class MerchantAcceptInviteComponent implements OnInit {
  private readonly api = inject(MerchantApiService);
  private readonly route = inject(ActivatedRoute);

  readonly state = signal<'working' | 'done' | 'failed'>('working');
  readonly email = signal('');
  readonly error = signal('');

  ngOnInit(): void {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.error.set('The invite link is missing its token.');
      this.state.set('failed');
      return;
    }
    this.api.acceptInvite(token).subscribe({
      next: ({ email }) => {
        this.email.set(email);
        this.state.set('done');
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'The invite link is invalid or has expired.'));
        this.state.set('failed');
      },
    });
  }
}
