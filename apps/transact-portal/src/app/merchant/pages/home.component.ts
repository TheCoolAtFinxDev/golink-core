import { Component, OnInit, inject, signal } from '@angular/core';
import { DecimalPipe, PercentPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MerchantContextService } from '../merchant-context.service';
import { MerchantPaymentsService, MerchantSummary, formatMinor } from '../merchant-payments.service';
import { apiErrorMessage } from '../merchant-api.service';

const PERIODS = [
  { id: '7', label: 'Last 7 days', days: 7 },
  { id: '30', label: 'Last 30 days', days: 30 },
  { id: '90', label: 'Last 90 days', days: 90 },
];

@Component({
  standalone: true,
  imports: [DecimalPipe, PercentPipe, FormsModule, RouterLink],
  selector: 'app-merchant-home',
  template: `
    @if (context.me(); as me) {
      <div class="d-flex align-items-end flex-wrap gap-3 mb-4">
        <div>
          <h4 class="mb-1">{{ me.merchant.name }}</h4>
          <p class="text-muted mb-0">Welcome, {{ me.name }}.</p>
        </div>
        <select class="form-select form-select-sm ms-auto" style="width: auto" [(ngModel)]="period" (ngModelChange)="load()">
          @for (p of periods; track p.id) {
            <option [value]="p.id">{{ p.label }}</option>
          }
        </select>
      </div>
      @if (me.merchant.status !== 'ACTIVE') {
        <div class="alert alert-danger">This merchant account is suspended. Contact Golink.</div>
      } @else if (me.merchant.kybStatus !== 'APPROVED') {
        <div class="alert alert-warning">
          Your business verification (KYB) is <strong>{{ me.merchant.kybStatus }}</strong>. Live payments open once Golink approves it.
        </div>
      }
    }

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    @if (summary(); as s) {
      <div class="row g-3 mb-4">
        <div class="col-6 col-lg-3">
          <div class="card h-100 border-0 shadow-sm"><div class="card-body">
            <div class="text-muted small">Payments</div>
            <div class="fs-3 fw-semibold">{{ s.total | number }}</div>
            <div class="text-muted small">{{ s.inProgress | number }} in progress</div>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100 border-0 shadow-sm"><div class="card-body">
            <div class="text-muted small">Success rate</div>
            <div class="fs-3 fw-semibold">{{ s.successRate === null ? '—' : (s.successRate | percent: '1.0-1') }}</div>
            <div class="text-muted small">{{ s.succeeded | number }} succeeded · {{ s.failed | number }} failed</div>
          </div></div>
        </div>
        <div class="col-12 col-lg-6">
          <div class="card h-100 border-0 shadow-sm"><div class="card-body">
            <div class="text-muted small">Collected (succeeded)</div>
            @for (c of currencies(s.volumeMinor); track c) {
              <div class="fs-3 fw-semibold">{{ money(s.volumeMinor[c], c) }}</div>
            } @empty {
              <div class="fs-3 fw-semibold">—</div>
            }
          </div></div>
        </div>
      </div>

      <div class="card border-0 shadow-sm">
        <div class="card-header bg-white d-flex align-items-center">
          <h6 class="mb-0">By payment method</h6>
          <a routerLink="/merchant/payments" class="ms-auto small">View payments →</a>
        </div>
        <div class="table-responsive">
          <table class="table align-middle mb-0">
            <thead class="table-light"><tr><th>Method</th><th class="text-end">Payments</th><th class="text-end">Succeeded</th><th class="text-end">Failed</th><th class="text-end">Collected</th></tr></thead>
            <tbody>
              @for (r of s.byRail; track r.rail) {
                <tr>
                  <td>{{ r.rail }}</td>
                  <td class="text-end">{{ r.count | number }}</td>
                  <td class="text-end">{{ r.succeeded | number }}</td>
                  <td class="text-end">{{ r.failed | number }}</td>
                  <td class="text-end">
                    @for (c of currencies(r.volumeMinor); track c) {
                      <div>{{ money(r.volumeMinor[c], c) }}</div>
                    } @empty { — }
                  </td>
                </tr>
              } @empty {
                <tr><td colspan="5" class="text-center text-muted py-4">No payments in this period.</td></tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    } @else if (!error()) {
      <div class="text-muted">Loading…</div>
    }
  `,
})
export class MerchantHomeComponent implements OnInit {
  readonly context = inject(MerchantContextService);
  private readonly payments = inject(MerchantPaymentsService);

  readonly periods = PERIODS;
  readonly summary = signal<MerchantSummary | null>(null);
  readonly error = signal<string | null>(null);
  period = '30';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const days = PERIODS.find((p) => p.id === this.period)?.days ?? 30;
    const to = new Date();
    const from = new Date(to.getTime() - days * 24 * 3600 * 1000);
    this.error.set(null);
    this.payments.summary(from.toISOString(), to.toISOString()).subscribe({
      next: (s) => this.summary.set(s),
      error: (err) => this.error.set(apiErrorMessage(err, 'Could not load your figures.')),
    });
  }

  currencies(volume: Record<string, number>): string[] {
    return Object.keys(volume).sort();
  }

  money(minor: number, currency: string): string {
    return formatMinor(minor, currency);
  }
}
