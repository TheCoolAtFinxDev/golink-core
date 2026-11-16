// Opt-in provider sandbox acceptance. Skipped unless a provider's config is supplied:
//   PSP_SANDBOX_MPESA_CONFIG     M-PESA MerchantPspConfig.config JSON; baseUrl must be a /sandbox/ URL
//   PSP_SANDBOX_ECOCASH_CONFIG   EcoCash config JSON; baseUrl must be a /uat/ URL
//   PSP_SANDBOX_ECOCASH_MSISDN   optional — only then is a USSD payment prompt sent to that phone
//   PSP_SANDBOX_ALLOW_PAYMENTS=true enables financial-request scenarios (off by default)
//   PSP_SANDBOX_MPESA_KNOWN_REFERENCE enables read-only verification of a successful transaction
//   PSP_SANDBOX_MPESA_UNKNOWN_CODE / PSP_SANDBOX_ECOCASH_UNKNOWN_CODE: confirmed unknown-reference codes
//   PSP_SANDBOX_EVIDENCE_FILE    optional — write redacted request outcomes as dated JSON evidence
// Never point this at live credentials: every case sends real requests to the provider.
import { parseSandboxConfig, requireProviderCode } from './sandbox-checks';
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { MpesaPaymentProvider } from './mpesa/mpesa.provider';
import { EcocashPaymentProvider } from './ecocash/ecocash.provider';
import type { PspSessionCacheService } from './psp-session-cache.service';
import type { ExecuteParams, PaymentExecutionResult } from './payment-provider.interface';

jest.setTimeout(180_000);

// Supplying credentials alone must not send a collection/disbursement request.
const allowPayments = process.env['PSP_SANDBOX_ALLOW_PAYMENTS'] === 'true';

// In-memory stand-in for the PspSessionCache table.
function memorySessionCache(): PspSessionCacheService {
  const tokens = new Map<string, { token: string; expiresAt: Date }>();
  return {
    hasValid: async (m: string, r: string) => (tokens.get(`${m}:${r}`)?.expiresAt ?? new Date(0)) > new Date(),
    getToken: async (m: string, r: string, refresh: () => Promise<{ token: string; expiresAt: Date }>) => {
      const hit = tokens.get(`${m}:${r}`);
      if (hit && hit.expiresAt > new Date()) return hit.token;
      const fresh = await refresh();
      tokens.set(`${m}:${r}`, fresh);
      return fresh.token;
    },
    invalidate: async (m: string, r: string) => { tokens.delete(`${m}:${r}`); },
  } as unknown as PspSessionCacheService;
}

const evidence: Array<Record<string, unknown>> = [];
function verify(provider: string, scenario: string, result: PaymentExecutionResult, assertions: () => void) {
  let verified = false;
  try { assertions(); verified = true; }
  finally {
    const raw = result.rawResponse as Record<string, unknown> | null | undefined;
    evidence.push({ at: new Date().toISOString(), provider, scenario, verified,
      status: result.status, pspReference: result.pspReference,
      providerCode: raw?.['output_ResponseCode'] ?? raw?.['code'] ?? null });
  }
}

afterAll(() => {
  const file = process.env['PSP_SANDBOX_EVIDENCE_FILE'];
  if (file && evidence.length) writeFileSync(file, JSON.stringify(evidence, null, 2));
});

function params(pspConfig: Record<string, unknown>, overrides: Partial<ExecuteParams>): ExecuteParams {
  return {
    paymentId: randomUUID(), merchantId: 'sandbox-acceptance', direction: 'DEBIT', transactionType: 'C2B',
    amountMinor: 1000, currency: 'LSL', payer: {}, payee: { name: 'GoLink sandbox test' },
    merchantReference: `SBX${Date.now()}`, pspConfig, ...overrides,
  };
}

const mpesaConfig = parseSandboxConfig(process.env['PSP_SANDBOX_MPESA_CONFIG'], 'sandbox');
const SANDBOX_MSISDN = '000000000001'; // Vodacom OpenAPI sandbox test customer

(mpesaConfig ? describe : describe.skip)('M-PESA sandbox acceptance', () => {
  const provider = new MpesaPaymentProvider(memorySessionCache());
  let c2bReference: string | null = process.env['PSP_SANDBOX_MPESA_KNOWN_REFERENCE'] ?? null;

  (allowPayments ? it : it.skip)('C2B collection is accepted', async () => {
    const result = await provider.execute(params(mpesaConfig!, { payer: { phone: SANDBOX_MSISDN } }));
    verify('MPESA', 'c2b', result, () => {
      requireProviderCode(result, 'output_ResponseCode', 'INS-0');
      expect(['SUCCESS', 'PENDING']).toContain(result.status);
      expect(result.failureReason).toBeNull();
      expect(result.pspReference).toBeTruthy();
    });
    c2bReference = result.pspReference;
  });

  (allowPayments ? it : it.skip)('an invalid MSISDN is a definitive FAILED, not an unresolved payment', async () => {
    const result = await provider.execute(params(mpesaConfig!, { payer: { phone: '123' } }));
    verify('MPESA', 'c2b-invalid-msisdn', result, () => {
      requireProviderCode(result, 'output_ResponseCode', 'INS-2051');
      expect(result.status).toBe('FAILED');
    });
  });

  (allowPayments ? it : it.skip)('B2C disbursement is accepted', async () => {
    const result = await provider.execute(params(mpesaConfig!, { direction: 'CREDIT', transactionType: 'B2C', payee: { phone: SANDBOX_MSISDN, description: 'GoLink sandbox test' } }));
    verify('MPESA', 'b2c', result, () => {
      requireProviderCode(result, 'output_ResponseCode', 'INS-0');
      expect(['SUCCESS', 'PENDING']).toContain(result.status);
      expect(result.failureReason).toBeNull();
      expect(result.pspReference).toBeTruthy();
    });
  });

  (allowPayments || c2bReference ? it : it.skip)('status query confirms a known successful payment', async () => {
    expect(c2bReference).toBeTruthy();
    const result = await provider.getStatus({ paymentId: randomUUID(), merchantId: 'sandbox-acceptance', pspReference: c2bReference!, pspConfig: mpesaConfig! });
    verify('MPESA', 'query-status-c2b', result, () => {
      requireProviderCode(result, 'output_ResponseCode', 'INS-0');
      expect(result.status).toBe('SUCCESS');
    });
  });

  (process.env['PSP_SANDBOX_MPESA_UNKNOWN_CODE'] ? it : it.skip)('status query of an unknown reference stays unresolved', async () => {
    const result = await provider.getStatus({ paymentId: randomUUID(), merchantId: 'sandbox-acceptance', pspReference: 'NOSUCHTX0001', pspConfig: mpesaConfig! });
    verify('MPESA', 'query-status-unknown', result, () => {
      requireProviderCode(result, 'output_ResponseCode', process.env['PSP_SANDBOX_MPESA_UNKNOWN_CODE']!);
      expect(result.status).toBe('PENDING');
    });
  });
});

const ecocashConfig = parseSandboxConfig(process.env['PSP_SANDBOX_ECOCASH_CONFIG'], 'uat');
const ecocashMsisdn = process.env['PSP_SANDBOX_ECOCASH_MSISDN'];

(ecocashConfig ? describe : describe.skip)('EcoCash UAT acceptance', () => {
  const provider = new EcocashPaymentProvider(memorySessionCache());

  (process.env['PSP_SANDBOX_ECOCASH_UNKNOWN_CODE'] ? it : it.skip)('logs in and a status check of an unknown reference stays unresolved', async () => {
    const result = await provider.getStatus({ paymentId: randomUUID(), merchantId: 'sandbox-acceptance', pspReference: `GLNK-NOSUCH${Date.now() % 100000}`, pspConfig: ecocashConfig! });
    verify('ECOCASH', 'check-unknown', result, () => {
      requireProviderCode(result, 'code', process.env['PSP_SANDBOX_ECOCASH_UNKNOWN_CODE']!);
      expect(result.status).toBe('PENDING');
    });
  });

  (allowPayments && ecocashMsisdn ? it : it.skip)('pay-merchant sends a USSD prompt and returns a reference', async () => {
    const result = await provider.execute(params(ecocashConfig!, { amountMinor: 100, payer: { phone: ecocashMsisdn } }));
    verify('ECOCASH', 'pay-merchant', result, () => {
      expect(['SUCCESS', 'PENDING']).toContain(result.status);
      expect(result.pspReference).toBeTruthy();
      expect(result.rawResponse).toEqual(expect.objectContaining({ request_id: expect.any(String) }));
    });
  });
});
