import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

// Merchants choose their own webhook URLs, so without this Transact could be
// made to POST into Golink's own network (localhost services, the database,
// cloud metadata). Set WEBHOOK_ALLOW_PRIVATE_TARGETS=true only on a local
// setup whose test receiver runs on a private address.
const privateRanges = new BlockList();
for (const [net, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
  ['224.0.0.0', 4],
] as const) {
  privateRanges.addSubnet(net, prefix, 'ipv4');
}
privateRanges.addAddress('::', 'ipv6');
privateRanges.addAddress('::1', 'ipv6');
privateRanges.addSubnet('fc00::', 7, 'ipv6');
privateRanges.addSubnet('fe80::', 10, 'ipv6');

const allowPrivateTargets = () => process.env['WEBHOOK_ALLOW_PRIVATE_TARGETS'] === 'true';

/** Throws with a human-readable reason if `url` must not receive merchant webhooks. */
export async function assertDeliverableUrl(url: string): Promise<void> {
  const parsed = new URL(url);
  if (allowPrivateTargets()) return;

  if (parsed.protocol !== 'https:') throw new Error('Webhook URL must use https');

  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host) ? [{ address: host, family: isIP(host) }] : await lookup(host, { all: true });
  for (const { address, family } of addresses) {
    if (privateRanges.check(address, family === 6 ? 'ipv6' : 'ipv4')) {
      throw new Error(`Webhook URL resolves to a non-public address (${address})`);
    }
  }
}
