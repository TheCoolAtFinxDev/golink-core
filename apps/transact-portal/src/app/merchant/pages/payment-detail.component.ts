import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, JsonPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { apiErrorMessage } from '../merchant-api.service';
import { MerchantPaymentDetail, MerchantPaymentsService, formatMinor, statusBadge } from '../merchant-payments.service';

@Component({
  standalone: true,
  imports: [DatePipe, JsonPipe, RouterLink],
  selector: 'app-merchant-payment-detail',
  template: `
    <a routerLink="/merchant/payments" class="small d-inline-block mb-3">← Payments</a>
    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }
    @if (payment(); as p) {
      <div class="d-flex align-items-center flex-wrap gap-2 mb-3">
        <h4 class="mb-0">{{ money(p.amountMinor, p.currency) }}</h4>
        <span class="badge" [class]="'badge ' + badge(p.status)">{{ p.status }}</span>
      </div>
      <div class="row g-3">
        <div class="col-lg-7">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white"><h6 class="mb-0">Details</h6></div>
            <div class="card-body">
              <table class="table table-sm table-borderless mb-0">
                <tbody>
                  <tr><th class="text-muted fw-normal w-25">Payment id</th><td><code>{{ p.id }}</code></td></tr>
                  <tr><th class="text-muted fw-normal">Your reference</th><td>{{ p.sourceReference || '—' }}</td></tr>
                  <tr><th class="text-muted fw-normal">Description</th><td>{{ p.description || '—' }}</td></tr>
                  <tr><th class="text-muted fw-normal">Method</th><td>{{ p.rail }} · {{ p.direction === 'DEBIT' ? 'Collection' : 'Payout' }}</td></tr>
                  <tr><th class="text-muted fw-normal">Created</th><td>{{ p.createdAt | date: 'medium' }}</td></tr>
                  <tr><th class="text-muted fw-normal">Last update</th><td>{{ p.updatedAt | date: 'medium' }}</td></tr>
                  @if (p.metadata) {
                    <tr><th class="text-muted fw-normal">Metadata</th><td><pre class="small mb-0">{{ p.metadata | json }}</pre></td></tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div class="col-lg-5">
          <div class="card border-0 shadow-sm">
            <div class="card-header bg-white"><h6 class="mb-0">Attempts</h6></div>
            <ul class="list-group list-group-flush">
              @for (a of p.attempts; track a.attempt) {
                <li class="list-group-item">
                  <div class="d-flex"><strong>#{{ a.attempt }}</strong>
                    <span class="badge ms-auto" [class]="'badge ms-auto ' + badge(a.status)">{{ a.status }}</span></div>
                  <div class="small text-muted">{{ a.executedAt | date: 'medium' }}@if (a.completedAt) { → {{ a.completedAt | date: 'mediumTime' }} }</div>
                  @if (a.pspReference) { <div class="small">Provider ref: <code>{{ a.pspReference }}</code></div> }
                </li>
              } @empty {
                <li class="list-group-item text-muted small">Not sent to a provider yet.</li>
              }
            </ul>
          </div>
          @if (p.splits.length) {
            <div class="card border-0 shadow-sm mt-3">
              <div class="card-header bg-white"><h6 class="mb-0">Splits</h6></div>
              <ul class="list-group list-group-flush">
                @for (s of p.splits; track $index) {
                  <li class="list-group-item d-flex small">
                    <span>{{ s.description || s.merchantId }}</span>
                    <span class="ms-auto">{{ money(s.amountMinor, p.currency) }} · {{ s.status }}</span>
                  </li>
                }
              </ul>
            </div>
          }
        </div>
      </div>
    } @else if (!error()) {
      <div class="text-muted">Loading…</div>
    }
  `,
})
export class MerchantPaymentDetailComponent implements OnInit {
  private readonly payments = inject(MerchantPaymentsService);
  private readonly route = inject(ActivatedRoute);
  readonly payment = signal<MerchantPaymentDetail | null>(null);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.payments.get(id).subscribe({
      next: (p) => this.payment.set(p),
      error: (err) => this.error.set(apiErrorMessage(err, 'Payment not found.')),
    });
  }

  money(minor: number, currency: string): string {
    return formatMinor(minor, currency);
  }

  badge(status: string): string {
    return statusBadge(status);
  }
}
