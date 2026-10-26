import { createHmac, timingSafeEqual } from 'node:crypto';
import type { WebhookEvent } from './types.js';

export const VETX_SIGNATURE_HEADER = 'x-vetx-signature';

/**
 * Verify an incoming VetX webhook and parse it. `rawBody` must be the exact
 * bytes received — re-serialising parsed JSON will not match the signature.
 * Rejects events signed more than `toleranceSeconds` ago to block replays.
 */
export function verifyVetxWebhook<T = Record<string, unknown>>(
  secret: string,
  rawBody: string | Buffer,
  signatureHeader: string | undefined,
  toleranceSeconds = 300,
): WebhookEvent<T> {
  const parts = Object.fromEntries(
    (signatureHeader ?? '')
      .split(',')
      .map((p) => p.split('=', 2) as [string, string]),
  );
  const timestamp = Number(parts['t']);
  const signature = parts['v1'];
  if (!timestamp || !signature)
    throw new Error('Missing or malformed VetX signature header');
  if (Math.abs(Date.now() / 1000 - timestamp) > toleranceSeconds) {
    throw new Error('VetX webhook timestamp outside tolerance');
  }

  const body = typeof rawBody === 'string' ? rawBody : rawBody.toString('utf8');
  const expected = createHmac('sha256', secret)
    .update(`${timestamp}.${body}`)
    .digest();
  const received = Buffer.from(signature, 'hex');
  if (
    received.length !== expected.length ||
    !timingSafeEqual(received, expected)
  ) {
    throw new Error('Invalid VetX webhook signature');
  }
  return JSON.parse(body) as WebhookEvent<T>;
}
