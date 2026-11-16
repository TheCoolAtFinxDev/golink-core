import { UnauthorizedException } from '@nestjs/common';
import { createHash, timingSafeEqual } from 'node:crypto';

// Deployment contract for a provider or verified ingress gateway over TLS.
// Never inject this credential at an ingress that accepts unverified callbacks.
export function authenticateCallback(rail: string, merchant: unknown, key: unknown): string {
  const deny = () => { throw new UnauthorizedException('Invalid callback credentials'); };
  if (!['MPESA', 'ECOCASH', 'CPAY'].includes(rail) || typeof merchant !== 'string' || !merchant || typeof key !== 'string' || key.length > 512) return deny();
  let configured: unknown;
  try { configured = JSON.parse(process.env['PSP_CALLBACK_CREDENTIALS'] ?? 'null'); } catch { return deny(); }
  if (!Array.isArray(configured)) return deny();
  const matches = configured.filter(entry => entry && entry.rail === rail && entry.merchantId === merchant);
  if (matches.length !== 1) return deny();
  const expected: unknown = matches[0].key;
  if (typeof expected !== 'string' || expected.length < 32 || expected.length > 512) return deny();
  const hash = (s: string) => createHash('sha256').update(s).digest();
  if (!timingSafeEqual(hash(key), hash(expected))) return deny();
  return merchant;
}
