import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { apiErrorMessage } from '../merchant-api.service';
import { MerchantPayment, MerchantPaymentsService, PaymentFilters, formatMinor, statusBadge } from '../merchant-payments.service';

const PAGE_SIZE = 25;

@Component({
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink],
  selector: 'app-merchant-payments',
  template: `
    <div class="d-flex align-items-center flex-wrap gap-2 mb-3">
      <h4 class="mb-0">Payments</h4>
      <button type="button" class="btn btn-sm btn-outline-secondary ms-auto" [disabled]="exporting()" (click)="exportCsv()">
        <i class="ri-download-2-line me-1"></i>{{ exporting() ? 'Preparing…' : 'Export CSV' }}
      </button>
    </div>

    <form class="card border-0 shadow-sm mb-3" (ngSubmit)="search()">
      <div class="card-body row g-2 align-items-end">
        <div class="col-12 col-md-4">
          <label class="form-label small text-muted mb-1">Search</label>
          <input class="form-control form-control-sm" name="q" [(ngModel)]="filters.q" placeholder="Payment id or your reference" />
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small text-muted mb-1">Status</label>
          <select class="form-select form-select-sm" name="status" [(ngModel)]="filters.status">
            <option value="">Any</option>
            @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
          </select>
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small text-muted mb-1">Method</label>
          <select class="form-select form-select-sm" name="rail" [(ngModel)]="filters.rail">
            <option value="">Any</option>
            @for (r of rails; track r) { <option [value]="r">{{ r }}</option> }
          </select>
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small text-muted mb-1">From</label>
          <input type="date" class="form-control form-control-sm" name="from" [(ngModel)]="fromDate" />
        </div>
        <div class="col-6 col-md-2">
          <label class="form-label small text-muted mb-1">To</label>
          <input type="date" class="form-control form-control-sm" name="to" [(ngModel)]="toDate" />
        </div>
        <div class="col-12 d-flex gap-2">
          <button type="submit" class="btn btn-sm btn-primary">Apply</button>
          <button type="button" class="btn btn-sm btn-light" (click)="reset()">Reset</button>
        </div>
      </div>
    </form>

    @if (error()) {
      <div class="alert alert-danger">{{ error() }}</div>
    }

    <div class="card border-0 shadow-sm">
      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead class="table-light">
            <tr><th>Date</th><th>Reference</th><th>Method</th><th>Type</th><th>Status</th><th class="text-end">Amount</th></tr>
          </thead>
          <tbody>
            @for (p of items(); track p.id) {
              <tr [routerLink]="['/merchant/payments', p.id]" role="button">
                <td class="text-muted small text-nowrap">{{ p.createdAt | date: 'medium' }}</td>
                <td>
                  <div>{{ p.sourceReference || '—' }}</div>
                  <div class="text-muted small text-truncate" style="max-width: 18rem">{{ p.description }}</div>
                </td>
                <td>{{ p.rail }}</td>
                <td class="small">{{ p.direction === 'DEBIT' ? 'Collection' : 'Payout' }}</td>
                <td><span class="badge" [class]="'badge ' + badge(p.status)">{{ p.status }}</span></td>
                <td class="text-end text-nowrap">{{ money(p) }}</td>
              </tr>
            } @empty {
              <tr><td colspan="6" class="text-center text-muted py-4">{{ loading() ? 'Loading…' : 'No payments match.' }}</td></tr>
            }
          </tbody>
        </table>
      </div>
      @if (total() > pageSize) {
        <div class="card-footer bg-white d-flex align-items-center small">
          <span class="text-muted">{{ (page() - 1) * pageSize + 1 }}–{{ min(page() * pageSize, total()) }} of {{ total() }}</span>
          <div class="ms-auto btn-group">
            <button type="button" class="btn btn-sm btn-light" [disabled]="page() === 1" (click)="go(page() - 1)">Previous</button>
            <button type="button" class="btn btn-sm btn-light" [disabled]="page() * pageSize >= total()" (click)="go(page() + 1)">Next</button>
          </div>
        </div>
      }
    </div>
  `,
})
export class MerchantPaymentsComponent implements OnInit {
  private readonly payments = inject(MerchantPaymentsService);

  readonly statuses = ['PENDING', 'PROCESSING', 'SUCCEEDED', 'FAILED', 'CANCELLED'];
  readonly rails = ['CARD', 'MPESA', 'ECOCASH', 'EFT', 'CPAY', 'PAYSLIP'];
  readonly pageSize = PAGE_SIZE;
  readonly items = signal<MerchantPayment[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly loading = signal(false);
  readonly exporting = signal(false);
  readonly error = signal<string | null>(null);

  filters: PaymentFilters = { q: '', status: '', rail: '' };
  fromDate = '';
  toDate = '';

  ngOnInit(): void {
    this.go(1);
  }

  search(): void {
    this.go(1);
  }

  reset(): void {
    this.filters = { q: '', status: '', rail: '' };
    this.fromDate = '';
    this.toDate = '';
    this.go(1);
  }

  go(page: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.payments.list(this.query(), page, PAGE_SIZE).subscribe({
      next: (res) => {
        this.items.set(res.items);
        this.total.set(res.total);
        this.page.set(res.page);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Could not load payments.'));
        this.loading.set(false);
      },
    });
  }

  exportCsv(): void {
    this.exporting.set(true);
    this.payments.exportCsv(this.query()).subscribe({
      next: (csv) => {
        const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = `payments-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.exporting.set(false);
      },
      error: (err) => {
        this.error.set(apiErrorMessage(err, 'Could not export payments.'));
        this.exporting.set(false);
      },
    });
  }

  /** Date inputs are whole days in the browser's timezone; send an inclusive range. */
  query(): PaymentFilters {
    return {
      ...this.filters,
      from: this.fromDate ? new Date(`${this.fromDate}T00:00:00`).toISOString() : undefined,
      to: this.toDate ? new Date(`${this.toDate}T23:59:59.999`).toISOString() : undefined,
    };
  }

  money(p: MerchantPayment): string {
    return formatMinor(p.amountMinor, p.currency);
  }

  badge(status: string): string {
    return statusBadge(status);
  }

  min(a: number, b: number): number {
    return Math.min(a, b);
  }
}
