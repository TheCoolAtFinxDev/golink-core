import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MerchantApiService } from './merchant-api.service';

export interface MerchantPayment {
  id: string;
  direction: 'DEBIT' | 'CREDIT';
  rail: string;
  status: 'PENDING' | 'PROCESSING' | 'SUCCEEDED' | 'FAILED' | 'CANCELLED';
  amountMinor: number;
  currency: string;
  sourceReference: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}

export interface MerchantPaymentDetail extends MerchantPayment {
  attempts: { attempt: number; status: string; pspReference: string | null; executedAt: string; completedAt: string | null }[];
  splits: { merchantId: string; amountMinor: number; description: string | null; status: string }[];
}

export interface MerchantSummary {
  period: { from: string; to: string };
  total: number;
  succeeded: number;
  failed: number;
  inProgress: number;
  successRate: number | null;
  volumeMinor: Record<string, number>;
  byRail: { rail: string; count: number; succeeded: number; failed: number; volumeMinor: Record<string, number> }[];
}

export interface PaymentFilters {
  status?: string;
  rail?: string;
  direction?: string;
  from?: string;
  to?: string;
  q?: string;
}

@Injectable({ providedIn: 'root' })
export class MerchantPaymentsService {
  private readonly api = inject(MerchantApiService);

  summary(from: string, to: string): Observable<MerchantSummary> {
    return this.api.get<MerchantSummary>('/api/merchant-portal/summary', { from, to });
  }

  list(filters: PaymentFilters, page: number, pageSize: number) {
    return this.api.get<{ items: MerchantPayment[]; total: number; page: number; pageSize: number }>(
      '/api/merchant-portal/payments',
      { ...clean(filters), page, pageSize },
    );
  }

  get(id: string): Observable<MerchantPaymentDetail> {
    return this.api.get<MerchantPaymentDetail>(`/api/merchant-portal/payments/${encodeURIComponent(id)}`);
  }

  exportCsv(filters: PaymentFilters): Observable<string> {
    return this.api.getText('/api/merchant-portal/payments/export', clean(filters));
  }
}

function clean(filters: PaymentFilters): Record<string, string> {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== null && v !== '')) as Record<string, string>;
}

/** Minor units → "LSL 1,234.50". */
export function formatMinor(amountMinor: number, currency: string): string {
  return `${currency} ${(amountMinor / 100).toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function statusBadge(status: string): string {
  switch (status) {
    case 'SUCCEEDED':
    case 'SUCCESS':
      return 'bg-success-subtle text-success';
    case 'FAILED':
    case 'CANCELLED':
      return 'bg-danger-subtle text-danger';
    case 'PROCESSING':
      return 'bg-info-subtle text-info';
    default:
      return 'bg-warning-subtle text-warning';
  }
}
