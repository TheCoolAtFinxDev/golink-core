import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

// External clients choose their own webhook URLs, so without this VetX could
// be used to POST into Golink's own network (localhost services, DB hosts,
// cloud metadata). INTERNAL clients (Transact, Collect) are trusted to target
// private addresses since that's where they actually live.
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

/** Throws with a human-readable reason if `url` must not receive webhooks. */
export async function assertDeliverableUrl(
  url: string,
  allowPrivate: boolean,
): Promise<void> {
  const parsed = new URL(url);
  if (allowPrivate) return;

  if (parsed.protocol !== 'https:')
    throw new Error('Webhook URL must use https');

  const host = parsed.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(host)
    ? [{ address: host, family: isIP(host) }]
    : await lookup(host, { all: true });
  for (const { address, family } of addresses) {
    if (privateRanges.check(address, family === 6 ? 'ipv6' : 'ipv4')) {
      throw new Error(
        `Webhook URL resolves to a non-public address (${address})`,
      );
    }
  }
}
