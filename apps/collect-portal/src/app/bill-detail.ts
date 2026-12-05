import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Bill, CollectApi, errorMessage } from './collect-api';

@Component({
  imports: [RouterLink, DatePipe, DecimalPipe],
  template: `
    <section class="page"><a class="back" [routerLink]="['/organizations', organizationId, 'bills']">← All bills</a>
      <div class="section-heading"><div><p class="eyebrow">BILL DETAILS</p><h1>{{ bill()?.externalBillId || 'Bill' }}</h1></div><button class="quiet" [disabled]="loading()" (click)="refresh()">{{ loading() ? 'Refreshing…' : 'Refresh status' }}</button></div>
      @if (error()) { <p class="error" role="alert">{{ error() }}</p> }
      @if (loading()) { <p role="status">Loading bill and payment status…</p> }
      @if (bill(); as item) {
        <div class="bill-summary panel"><div><p class="eyebrow">BILL AMOUNT</p><h2 class="amount">{{ item.currency }} {{ item.amount / 100 | number:'1.2-2' }}</h2><span class="badge" [class.paid]="item.status === 'PAID'">{{ item.status.replaceAll('_', ' ') }}</span></div><dl><dt>Customer</dt><dd>{{ item.customer?.name || item.customer?.email || 'No linked customer' }}</dd><dt>Biller</dt><dd>{{ item.biller?.name || '—' }}</dd><dt>Description</dt><dd>{{ item.description || '—' }}</dd></dl></div>
        <div class="section-heading"><div><h2>Payment history</h2><p class="muted">Latest recorded payment activity. Refresh to check for updates.</p></div></div>
        <div class="panel table-wrap"><table><caption class="sr-only">Payment history for {{ item.externalBillId }}</caption><thead><tr><th>Date</th><th>Payment reference</th><th>Method</th><th>Amount</th><th>Status</th></tr></thead><tbody>
        @for (payment of item.paymentProjections; track payment.id) {
          <tr><td>{{ payment.occurredAt | date:'medium' }}</td><td class="reference">{{ payment.pspReference || payment.transactPaymentId }}</td><td>{{ payment.rail }}</td><td class="money">{{ payment.currency }} {{ payment.amount / 100 | number:'1.2-2' }}</td><td><span class="badge" [class.paid]="payment.status === 'SUCCEEDED'">{{ payment.status }}</span></td></tr>
        } @empty { <tr><td colspan="5" class="empty"><h3>No payments recorded yet</h3><p>Payments will appear here after processing. Creating a bill does not charge the customer.</p></td></tr> }
        </tbody></table></div>
        @if (updated()) { <p class="small muted" role="status">Last checked {{ updated() | date:'mediumTime' }}</p> }
      }
    </section>`,
})
export class BillDetail {
  private readonly api = inject(CollectApi); private readonly route = inject(ActivatedRoute); private readonly router = inject(Router);
  organizationId = ''; private billId = ''; private generation = 0;
  readonly bill = signal<Bill | null>(null); readonly error = signal(''); readonly loading = signal(true); readonly updated = signal<Date | null>(null);
  constructor() {
    inject(DestroyRef).onDestroy(() => { this.generation++; });
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe(params => {
      this.organizationId = params.get('organizationId') ?? ''; this.billId = params.get('billId') ?? '';
      this.bill.set(null); this.updated.set(null);
      if (!this.api.membership(this.organizationId)) { this.generation++; void this.router.navigateByUrl('/organizations'); return; }
      void this.refresh();
    });
  }
  async refresh() {
    const generation = ++this.generation, organizationId = this.organizationId;
    this.loading.set(true); this.error.set('');
    try {
      await this.api.loadSession();
      if (!this.api.membership(organizationId)) throw new Error('Access removed');
      const bill = await this.api.get<Bill>(`/bills/${encodeURIComponent(this.billId)}`);
      if (generation !== this.generation) return;
      if (bill.organizationId !== organizationId) throw new Error('Bill outside selected organization');
      this.bill.set(bill); this.updated.set(new Date());
    } catch (error) { if (generation === this.generation) { this.bill.set(null); this.error.set(errorMessage(error)); } }
    finally { if (generation === this.generation) this.loading.set(false); }
  }
}
