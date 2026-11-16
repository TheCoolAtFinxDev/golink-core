import type { PaymentExecutionResult } from './payment-provider.interface';

export function parseSandboxConfig(raw: string | undefined, segment: 'sandbox' | 'uat'): Record<string, unknown> | null {
  if (!raw) return null;
  let config: Record<string, unknown>;
  try {
    config = JSON.parse(raw);
    const url = new URL(String(config?.['baseUrl'] ?? ''));
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !url.pathname.split('/').includes(segment)) throw new Error();
  } catch {
    // Do not include the supplied JSON/URL: either may contain credentials.
    throw new Error(`Sandbox configuration requires an HTTPS URL with a ${segment} path segment and no credentials, query or fragment`);
  }
  return config;
}

export function requireProviderCode(result: PaymentExecutionResult, field: 'output_ResponseCode' | 'code', expected: string): void {
  const raw = result.rawResponse;
  const actual = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>)[field] : undefined;
  if (expected.trim() === '' || (typeof actual !== 'string' && typeof actual !== 'number') || String(actual) !== expected) {
    throw new Error('Expected provider response code was not received; unresolved status alone is not acceptance evidence');
  }
}
