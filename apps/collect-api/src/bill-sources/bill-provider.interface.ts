import type { BillSourceMethod } from '../../generated/prisma';

export interface BillQueryParams {
  billerId: string;
  externalBillId?: string;
  // Whatever identifies the bill on the biller's own system — phone, account number, email, etc.
  customerRef?: string;
  config: Record<string, unknown>;
}

export interface DiscoveredBill {
  externalBillId: string;
  amount: number;
  currency: string;
  description?: string;
  customerId?: string;
}

export interface BillQueryResult {
  found: boolean;
  bills: DiscoveredBill[];
  failureReason?: string;
  rawResponse?: unknown;
}

export interface BillProvider {
  readonly method: BillSourceMethod;
  queryBill(params: BillQueryParams): Promise<BillQueryResult>;
}
