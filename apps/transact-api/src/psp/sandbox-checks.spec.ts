import { parseSandboxConfig, requireProviderCode } from './sandbox-checks';
import type { PaymentExecutionResult } from './payment-provider.interface';

describe('Sandbox acceptance evidence', () => {
  const result = (rawResponse: unknown): PaymentExecutionResult => ({ status: 'PENDING', pspReference: null, failureReason: null, rawResponse });
  it('allows absent configuration without running a provider', () => {
    expect(parseSandboxConfig(undefined, 'sandbox')).toBeNull();
  });
  it('accepts an explicit HTTPS sandbox path', () => {
    expect(parseSandboxConfig(JSON.stringify({ baseUrl: 'https://example.test/api/sandbox/v1/' }), 'sandbox')).toBeTruthy();
  });
  it.each(['http://example.test/sandbox/', 'https://example.test/live?next=/sandbox/', 'https://example.test/live#/sandbox/', 'https://example.test/not-sandbox/', 'https://user:secret@example.test/sandbox/'])('rejects deceptive or insecure URL %s', baseUrl => {
    expect(() => parseSandboxConfig(JSON.stringify({ baseUrl }), 'sandbox')).toThrow('Sandbox configuration requires');
  });
  it.each([undefined, null, {}, { output_ResponseCode: 'INS-989' }, { output_ResponseCode: 'INS-999' }])('cannot certify an invalid MSISDN from an auth/unknown failure (%j)', raw => {
    expect(() => requireProviderCode({ ...result(raw), status: 'FAILED' }, 'output_ResponseCode', 'INS-2051')).toThrow();
  });
  it('requires the actual provider rejection code', () => {
    expect(() => requireProviderCode(result({ output_ResponseCode: 'INS-2051' }), 'output_ResponseCode', 'INS-2051')).not.toThrow();
  });
  it('does not certify an unavailable query from its pending status', () => {
    expect(() => requireProviderCode(result(null), 'code', '1')).toThrow();
  });
  it('matches string and numeric response codes without accepting arbitrary objects', () => {
    expect(() => requireProviderCode(result({ code: 1 }), 'code', '1')).not.toThrow();
    expect(() => requireProviderCode(result({ code: {} }), 'code', '[object Object]')).toThrow();
  });
});
