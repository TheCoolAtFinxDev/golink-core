// End-to-end M-PESA coverage through Golink Transact's public API (sandbox).
// Run inside the transact-api-sandbox container so it reaches the API on localhost:
//   docker exec -e K="$(cat <api-key-file>)" transact-api-sandbox \
//     node /workspace/documentation/mpesa-uat-2026-12/harness/transact-e2e.js
// Vodacom sandbox test values: C2B/B2C MSISDN 0000000000NN, B2B receiver 0000NN.
const BASE = 'http://localhost:4011/api';
const KEY = process.env.K;
const run = Date.now().toString(36);
const results = [];

async function call(method, path, body) {
  const t0 = Date.now();
  const r = await fetch(BASE + path, {
    method,
    headers: { 'x-api-key': KEY, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { http: r.status, body: json, ms: Date.now() - t0 };
}

function pick(b) {
  if (!b || typeof b !== 'object') return b;
  const out = {};
  for (const k of ['id', 'status', 'transactionType', 'pspReference', 'failureReason', 'message', 'mandateId', 'found', 'firstName', 'lastName', 'mandateStatus', 'success']) {
    if (b[k] !== undefined && b[k] !== null) out[k] = b[k];
  }
  return out;
}

async function step(operation, scenario, expect, method, path, body) {
  const res = await call(method, path, body);
  const got = pick(res.body);
  const ok = expect(res, got);
  results.push({ operation, scenario, http: res.http, ok, got });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${operation} | ${scenario} | HTTP ${res.http} | ${JSON.stringify(got)}`);
  return res;
}

const pay = (direction, payer, payee, n, extra = {}) => ({
  direction, rail: 'MPESA', idempotencyKey: `e2e-${run}-${n}`, amountMinor: 1000, currency: 'LSL',
  payer, payee, merchantReference: `E2E${run}${n}`.slice(0, 20), ...extra,
});
const status = (s) => (r, g) => r.http < 300 && g.status === s;

(async () => {
  // C2B — customer approves on phone
  const c2b = await step('C2B', 'Valid payment (…01)', status('SUCCEEDED'), 'POST', '/payments', pay('DEBIT', { name: 'T', phone: '000000000001' }, { name: 'Golink Charlie' }, 1));
  await step('C2B', 'Wrong PIN (…04) — single attempt', status('FAILED'), 'POST', '/payments', pay('DEBIT', { name: 'T', phone: '000000000004' }, { name: 'Golink Charlie' }, 2));
  await step('C2B', 'Insufficient balance (…08)', status('FAILED'), 'POST', '/payments', pay('DEBIT', { name: 'T', phone: '000000000008' }, { name: 'Golink Charlie' }, 3));
  await step('C2B', 'Timeout (…02) — left unresolved, not failed', (r, g) => r.http < 300 && g.status !== 'FAILED' && g.status !== 'SUCCEEDED', 'POST', '/payments', pay('DEBIT', { name: 'T', phone: '000000000002' }, { name: 'Golink Charlie' }, 4));
  // B2C — payout to wallet
  await step('B2C', 'Valid payout (…01)', status('SUCCEEDED'), 'POST', '/payments', pay('CREDIT', { name: 'Golink Charlie' }, { name: 'T', phone: '000000000001' }, 5));
  await step('B2C', 'Transaction failed (…03)', status('FAILED'), 'POST', '/payments', pay('CREDIT', { name: 'Golink Charlie' }, { name: 'T', phone: '000000000003' }, 6));
  // B2B — pay a business shortcode
  await step('B2B', 'Valid payment (000001)', status('SUCCEEDED'), 'POST', '/payments', pay('CREDIT', { name: 'Golink Charlie' }, { name: 'Biz', shortCode: '000001' }, 7));
  await step('B2B', 'Transaction failed (000003)', status('FAILED'), 'POST', '/payments', pay('CREDIT', { name: 'Golink Charlie' }, { name: 'Biz', shortCode: '000003' }, 8));
  // Reversal of the C2B above (sandbox only reverses its own test IDs — see report)
  if (c2b.body?.id) {
    await step('Reversal', `Refund C2B ${c2b.body.id.slice(0, 8)}`, (r, g) => r.http < 300 && g.status === 'SUCCEEDED', 'POST', `/payments/${c2b.body.id}/refund`, { reason: 'E2E reversal test' });
  }
  // Beneficiary name
  await step('Beneficiary', 'Name lookup (…01)', (r, g) => r.http < 300 && g.found === true, 'GET', '/mandates/beneficiary?phone=000000000001');
  // Direct Debit
  const m = await step('DD create', 'Mandate (…01)', (r, g) => r.http < 300 && !!(g.mandateId || g.id), 'POST', '/mandates', {
    customerPhone: '000000000001', reference: `E2E${run}`.slice(0, 20), agreedTC: true, frequency: '06',
    firstPaymentDate: '20270101', startRangeOfDays: '01', endRangeOfDays: '22', expiryDate: '20271231',
  });
  await step('DD create', 'Mandate rejected (…03)', (r) => r.http >= 400, 'POST', '/mandates', {
    customerPhone: '000000000003', reference: `E2X${run}`.slice(0, 20), agreedTC: true, frequency: '06',
    firstPaymentDate: '20270101', startRangeOfDays: '01', endRangeOfDays: '22', expiryDate: '20271231',
  });
  const spmId = m.body?.id ?? m.body?.storedPaymentMethodId;
  if (spmId) {
    await step('DD query', 'Check mandate', (r, g) => r.http < 300 && g.found === true, 'GET', `/mandates/${spmId}/check`);
    await step('DD charge', 'Charge mandate', status('SUCCEEDED'), 'POST', '/payments', pay('DEBIT', {}, { name: 'Golink Charlie' }, 9, { storedPaymentMethodId: spmId }));
    await step('DD cancel', 'Cancel mandate', (r) => r.http < 300, 'DELETE', `/mandates/${spmId}`);
  }
  console.log('\nSUMMARY ' + JSON.stringify(results));
})();
