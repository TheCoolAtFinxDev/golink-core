import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { MerchantApiService } from './merchant-api.service';

export interface MerchantApiKey {
  id: string;
  name: string;
  sourceSystem: string;
  keyPrefix: string;
  isActive: boolean;
  lastUsedAt: string | null;
  createdAt: string;
}

export interface MerchantWebhook {
  id: string;
  url: string;
  events: string[];
  isActive: boolean;
  createdAt: string;
}

export interface WebhookDelivery {
  id: string;
  eventType: string;
  status: 'PENDING' | 'DELIVERED' | 'FAILED';
  attempts: number;
  lastAttemptAt: string | null;
  nextRetryAt: string | null;
  lastStatusCode: number | null;
  lastError: string | null;
  deliveredAt: string | null;
  createdAt: string;
}

export const WEBHOOK_EVENTS = ['payment.created', 'payment.succeeded', 'payment.failed', 'payment.cancelled', 'payment.refunded'];
export const KEY_SOURCE_SYSTEMS = [
  { id: 'MERCHANT_POS', label: 'Point of sale / online store' },
  { id: 'ODOO_ERP', label: 'Odoo / ERP' },
  { id: 'OTHER', label: 'Other' },
];

@Injectable({ providedIn: 'root' })
export class MerchantDevelopersService {
  private readonly api = inject(MerchantApiService);

  listKeys(): Observable<MerchantApiKey[]> {
    return this.api.get<MerchantApiKey[]>('/api/merchant-portal/api-keys');
  }

  createKey(name: string, sourceSystem: string): Observable<{ client: MerchantApiKey; rawKey: string }> {
    return this.api.post('/api/merchant-portal/api-keys', { name, sourceSystem });
  }

  revokeKey(id: string): Observable<{ id: string; isActive: boolean }> {
    return this.api.delete(`/api/merchant-portal/api-keys/${id}`);
  }

  listWebhooks(): Observable<MerchantWebhook[]> {
    return this.api.get<MerchantWebhook[]>('/api/merchant-portal/webhooks');
  }

  createWebhook(url: string, events: string[]): Observable<MerchantWebhook & { secret: string }> {
    return this.api.post('/api/merchant-portal/webhooks', { url, events });
  }

  deleteWebhook(id: string): Observable<unknown> {
    return this.api.delete(`/api/merchant-portal/webhooks/${id}`);
  }

  deliveries(id: string, page = 1): Observable<{ items: WebhookDelivery[]; total: number; page: number; pageSize: number }> {
    return this.api.get(`/api/merchant-portal/webhooks/${id}/deliveries`, { page });
  }

  redeliver(id: string, deliveryId: string): Observable<unknown> {
    return this.api.post(`/api/merchant-portal/webhooks/${id}/deliveries/${deliveryId}/redeliver`);
  }
}
