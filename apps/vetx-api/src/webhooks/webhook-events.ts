// Outbound event catalogue. Names are part of the public contract with
// clients (they subscribe by these strings), so only ever add — never rename.
export const WEBHOOK_EVENT_TYPES = [
  'kyc_case.created',
  'kyc_case.document_submitted',
  'kyc_case.document_reviewed',
  'kyc_case.tier_changed',
  'kyc_case.decided',
  'webhook.test',
] as const;

export type WebhookEventType = (typeof WEBHOOK_EVENT_TYPES)[number];

// The body POSTed to a client's endpoint.
export interface WebhookEventPayload {
  id: string;
  type: WebhookEventType;
  createdAt: string;
  data: Record<string, unknown>;
}
