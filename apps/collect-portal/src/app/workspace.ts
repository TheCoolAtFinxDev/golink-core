import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { combineLatest } from 'rxjs';
import { Biller, Bill, CollectApi, Customer, Page, errorMessage } from './collect-api';

// Decimal input is converted exactly, without floating point rounding of money.
export function minorUnits(value: string): number | null {
  if (!/^\d+(\.\d{1,2})?$/.test(value)) return null;
  const [whole, fraction = ''] = value.split('.');
  const result = Number(whole) * 100 + Number(fraction.padEnd(2, '0'));
  return Number.isSafeInteger(result) && result > 0 && result <= 2147483647 ? result : null;
}

@Component({
  imports: [FormsModule, RouterLink, DecimalPipe],
  templateUrl: './workspace.html',
})
export class Workspace {
  readonly api = inject(CollectApi);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroy = inject(DestroyRef);
  organizationId = ''; section = 'customers'; page = 1;
  readonly loading = signal(true); readonly saving = signal(false); readonly error = signal(''); readonly success = signal('');
  readonly customers = signal<Customer[]>([]); readonly bills = signal<Bill[]>([]); readonly billers = signal<Biller[]>([]);
  readonly selectedCustomer = signal<Customer | null>(null); readonly total = signal(0);
  readonly showCustomerForm = signal(false);
  name = ''; email = ''; phone = '';
  billerId = ''; reference = ''; amount = ''; currency = 'LSL'; description = '';
  private generation = 0;

  constructor() {
    this.destroy.onDestroy(() => { this.generation++; });
    combineLatest([this.route.paramMap, this.route.queryParamMap]).pipe(takeUntilDestroyed()).subscribe(([params, query]) => {
      this.organizationId = params.get('organizationId') ?? '';
      this.section = params.get('section') ?? 'customers';
      if (!this.api.membership(this.organizationId) || !['customers', 'bills'].includes(this.section)) {
        this.generation++;
        void this.router.navigateByUrl('/organizations'); return;
      }
      const page = Number(query.get('page') ?? 1);
      this.page = Number.isSafeInteger(page) && page > 0 ? page : 1;
      this.resetForm(); this.success.set(''); this.showCustomerForm.set(false);
      void this.load(query.get('customer'));
    });
  }

  get organization() { return this.api.membership(this.organizationId)?.organization; }
  get canWrite() { return this.api.canWrite(this.organizationId); }
  get lastPage() { return Math.max(1, Math.ceil(this.total() / 20)); }
  get amountMinor() { return minorUnits(this.amount); }

  async load(customerId = this.route.snapshot.queryParamMap.get('customer')) {
    const generation = ++this.generation;
    const id = this.organizationId;
    this.loading.set(true); this.error.set(''); this.customers.set([]); this.bills.set([]); this.selectedCustomer.set(null); this.billers.set([]); this.total.set(0);
    try {
      const query = new URLSearchParams({ organizationId: id, page: String(this.page), pageSize: '20' });
      if (this.section === 'customers') {
        const result = await this.api.get<Page<Customer>>(`/customers?${query}`);
        if (generation !== this.generation) return;
        this.customers.set(result.items); this.total.set(result.total);
      } else {
        const [result, customer, billers] = await Promise.all([
          this.api.get<Page<Bill>>(`/bills?${query}`),
          customerId && this.canWrite ? this.api.get<Customer>(`/customers/${encodeURIComponent(customerId)}`) : null,
          customerId && this.canWrite ? this.api.get<Biller[]>(`/organizations/${encodeURIComponent(id)}/billers`) : [],
        ]);
        if (generation !== this.generation) return;
        if (customer && customer.organizationId !== id) throw new Error('Customer outside selected organization');
        this.bills.set(result.items); this.total.set(result.total); this.selectedCustomer.set(customer); this.billers.set(billers);
        this.billerId = billers[0]?.id ?? ''; this.currency = billers[0]?.defaultCurrency ?? 'LSL';
      }
    } catch (error) { if (generation === this.generation) this.error.set(errorMessage(error)); }
    finally { if (generation === this.generation) this.loading.set(false); }
  }

  changePage(page: number) { void this.router.navigate([], { relativeTo: this.route, queryParams: { page }, queryParamsHandling: 'merge' }); }
  chooseBiller() { this.currency = this.billers().find(b => b.id === this.billerId)?.defaultCurrency ?? 'LSL'; }
  private resetForm() { this.name = ''; this.email = ''; this.phone = ''; this.reference = ''; this.amount = ''; this.description = ''; this.billerId = ''; }

  async createCustomer() {
    if (!this.canWrite || this.saving()) return;
    const id = this.organizationId, generation = this.generation;
    this.saving.set(true); this.error.set(''); this.success.set('');
    try {
      const customer = await this.api.post<Customer>('/customers', { organizationId: id, name: this.name.trim(), email: this.email.trim(), phoneNumber: this.phone.trim() || undefined });
      if (generation !== this.generation) return;
      this.resetForm(); this.showCustomerForm.set(false);
      this.success.set(`Customer ${customer.name || customer.email} created. Choose Create bill to continue.`);
      if (this.page !== 1) this.changePage(1); else await this.load();
    } catch (error) { if (generation === this.generation) this.error.set(errorMessage(error)); }
    finally { this.saving.set(false); }
  }

  async createBill() {
    const customer = this.selectedCustomer();
    if (!this.canWrite || !customer || !this.amountMinor || this.saving()) return;
    const id = this.organizationId, generation = this.generation;
    this.saving.set(true); this.error.set('');
    try {
      const bill = await this.api.post<Bill>('/bills', {
        organizationId: id, customerId: customer.id, billerId: this.billerId, externalBillId: this.reference.trim(),
        amount: this.amountMinor, currency: this.currency.trim().toUpperCase(), description: this.description.trim() || undefined, type: 'ADHOC',
      });
      if (generation === this.generation) await this.router.navigate(['/organizations', id, 'bills', bill.id]);
    } catch (error) { if (generation === this.generation) this.error.set(errorMessage(error)); }
    finally { this.saving.set(false); }
  }
}
