// Generic M-PESA sandbox caller. Usage:
//   MPESA_API_KEY=... node call.js <METHOD> <path> '<json body or query>' [timeoutMs]
// Prints one JSON line {method,path,request,status,response,ms}.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const PUB = fs.readFileSync(path.join(__dirname, 'session.js'), 'utf8').match(/const PUB = '([^']+)'/)[1];
const BASE = 'https://openapi.m-pesa.com/sandbox/ipg/v2/vodacomLES';
const ORIGIN = process.env.MPESA_ORIGIN || 'http://102.209.117.154';
const CACHE = path.join(__dirname, '.session');
const key = crypto.createPublicKey({ key: Buffer.from(PUB, 'base64'), format: 'der', type: 'spki' });
const enc = (s) => crypto.publicEncrypt({ key, padding: crypto.constants.RSA_PKCS1_PADDING }, Buffer.from(s)).toString('base64');

async function session() {
  try {
    const c = JSON.parse(fs.readFileSync(CACHE, 'utf8'));
    if (Date.now() - c.at < 50 * 60 * 1000) return c;
  } catch {}
  const r = await fetch(`${BASE}/getSession/`, { headers: { Authorization: `Bearer ${enc(process.env.MPESA_API_KEY)}`, Origin: ORIGIN } });
  const body = await r.json();
  if (!body.output_SessionID) throw new Error('getSession failed ' + JSON.stringify(body));
  const c = { id: body.output_SessionID, at: Date.now(), raw: { ...body, output_SessionID: '<redacted>' }, status: r.status };
  fs.writeFileSync(CACHE, JSON.stringify(c), { mode: 0o600 });
  await new Promise((res) => setTimeout(res, 30000)); // session activation
  return c;
}

(async () => {
  const [method, p, input, timeout] = process.argv.slice(2);
  if (method === 'SESSION') {
    try { fs.unlinkSync(CACHE); } catch {}
    const s = await session();
    console.log(JSON.stringify({ method: 'GET', path: '/getSession/', request: { headers: { Authorization: 'Bearer <RSA-encrypted API key>', Origin: ORIGIN } }, status: s.status, response: s.raw }));
    return;
  }
  const s = await session();
  const data = JSON.parse(input || '{}');
  let url = `${BASE}${p}`;
  const init = { method, headers: { Authorization: `Bearer ${enc(s.id)}`, Origin: ORIGIN, 'Content-Type': 'application/json' } };
  if (method === 'GET') url += '?' + new URLSearchParams(data);
  else init.body = JSON.stringify(data);
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), Number(timeout || 130000));
  const t0 = Date.now();
  let status, response;
  try {
    const r = await fetch(url, { ...init, signal: ctl.signal });
    status = r.status;
    const txt = await r.text();
    try { response = JSON.parse(txt); } catch { response = txt; }
  } catch (e) { status = 'ERR'; response = String(e.name === 'AbortError' ? 'client timeout' : e.message); }
  clearTimeout(t);
  console.log(JSON.stringify({ method, path: p, request: data, status, response, ms: Date.now() - t0 }));
})();
