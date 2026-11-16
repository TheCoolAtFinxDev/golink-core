import type { BillStatus } from '../event-types.js';

export interface CollectCustomerCreatedPayload {
  customerId: string;
  name: string;
  phone: string;
}

export interface CollectBillCreatedPayload {
  billId: string;
  organizationId: string;
  customerId: string;
  amount: number;
  currency: string;
  description?: string;
}

export interface CollectBillUpdatedPayload {
  billId: string;
  status: BillStatus;
  updatedFields: Partial<{
    amount: number;
    currency: string;
    description: string;
    dueDate: string;
    status: BillStatus;
  }>;
}

// A Biller's collection-rail selection (Collect's CollectionRail enum) changed —
// consumed by transact-api to keep a matching Merchant(type: BILLER) profile in sync.
export interface CollectBillerRailConfiguredPayload {
  billerId: string;
  organizationId: string;
  billerName: string;
  billerCode: string;
  rail: string;
  isActive: boolean;
  /** Rail-specific contract settings owned by Collect, e.g. Nedbank CPS for BANK. */
  config?: Record<string, unknown>;
}
