import { Injectable, Logger } from '@nestjs/common';
import type { BillSourceMethod } from '../../generated/prisma';
import type { BillProvider, BillQueryParams, BillQueryResult, DiscoveredBill } from './bill-provider.interface';

// Config shape for a Biller's Query Bill API, stored in BillSourceConfig.config.
export interface QueryApiConfig {
  baseUrl: string;
  queryPath?: string; // e.g. '/bills/{customerRef}' — defaults to '/bills'
  authMethod?: 'NONE' | 'BEARER' | 'BASIC';
  authToken?: string;
  username?: string;
  password?: string;
}

interface RawBill {
  externalBillId?: unknown;
  amount?: unknown;
  currency?: unknown;
  description?: unknown;
  customerId?: unknown;
}

// Generic implementation covering biller APIs that return a JSON bill (or list of bills) for
// a given customer reference. Billers with different response shapes get their own provider
// later — this is the first concrete adapter for the QUERY_API method.
@Injectable()
export class QueryApiBillProvider implements BillProvider {
  readonly method: BillSourceMethod = 'QUERY_API';
  private readonly logger = new Logger(QueryApiBillProvider.name);

  async queryBill(params: BillQueryParams): Promise<BillQueryResult> {
    const config = params.config as unknown as QueryApiConfig;
    if (!config?.baseUrl) {
      return { found: false, bills: [], failureReason: 'Biller Query Bill API is not configured (missing baseUrl)' };
    }

    const path = (config.queryPath ?? '/bills').replace('{customerRef}', encodeURIComponent(params.customerRef ?? ''));
    const query = new URLSearchParams();
    if (params.customerRef) query.set('customerRef', params.customerRef);
    if (params.externalBillId) query.set('externalBillId', params.externalBillId);
    const url = `${config.baseUrl.replace(/\/$/, '')}${path}?${query.toString()}`;

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (config.authMethod === 'BEARER' && config.authToken) {
      headers['Authorization'] = `Bearer ${config.authToken}`;
    } else if (config.authMethod === 'BASIC' && config.username) {
      headers['Authorization'] = `Basic ${Buffer.from(`${config.username}:${config.password ?? ''}`).toString('base64')}`;
    }

    let body: unknown;
    try {
      const res = await fetch(url, { method: 'GET', headers });
      body = await res.json().catch(() => null);
      if (!res.ok) {
        return { found: false, bills: [], failureReason: `Biller API returned ${res.status}`, rawResponse: body };
      }
    } catch (err) {
      this.logger.error(`Query Bill API call failed for biller=${params.billerId}: ${(err as Error).message}`);
      return { found: false, bills: [], failureReason: (err as Error).message };
    }

    const rawBills: RawBill[] = Array.isArray(body)
      ? body
      : body && typeof body === 'object' && Array.isArray((body as Record<string, unknown>)['bills'])
        ? ((body as Record<string, unknown>)['bills'] as RawBill[])
        : body
          ? [body as RawBill]
          : [];

    const bills: DiscoveredBill[] = rawBills
      .filter(b => b.externalBillId && typeof b.amount === 'number' && b.currency)
      .map(b => ({
        externalBillId: String(b.externalBillId),
        amount: b.amount as number,
        currency: String(b.currency),
        description: b.description ? String(b.description) : undefined,
        customerId: b.customerId ? String(b.customerId) : undefined,
      }));

    return { found: bills.length > 0, bills, rawResponse: body };
  }
}
