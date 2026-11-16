// Operator-only recovery utility. No default URL and no automatic .env loading.
// Run after reviewing dead letters or reconciliation differences.
const [mode, service, first = '', second] = process.argv.slice(2);
if (!['collect-api', 'transact-api'].includes(service) || !['snapshot', 'replay'].includes(mode)) {
  throw new Error('Usage: node scripts/domain-events.cjs snapshot <service> [after-id] [limit] | replay <service> <stream> <message-id>');
}
if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL explicitly to the target service database');
const { PrismaClient } = require(`../apps/${service}/generated/prisma`);
const prisma = new PrismaClient();
async function main() {
  if (mode === 'replay') {
    const expected = service === 'collect-api' ? 'golink.transact.events' : 'golink.collect.events';
    if (first !== expected || !second) throw new Error('Stream must be this service\'s incoming stream and a message ID is required');
    const { replayDeadLetter } = await import('@golink-suite/domain-events');
    await replayDeadLetter(prisma, first, second);
    console.log(JSON.stringify({ replayQueued: true, stream: first, messageId: second }));
    return;
  }
  const limit = Number(second ?? 100);
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000) throw new Error('limit must be between 1 and 1000');
  const table = service === 'collect-api' ? 'BillerCollectionRailConfig' : 'PaymentInstruction';
  // Advancing only the trigger-owned version queues a fresh authoritative
  // snapshot. It neither calls PSPs nor changes payment/subscription status.
  const rows = await prisma.$queryRawUnsafe(`UPDATE "${table}" SET "eventVersion" = "eventVersion"
    WHERE id IN (SELECT id FROM "${table}" WHERE id > $1 ORDER BY id LIMIT $2) RETURNING id`, first, limit);
  rows.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  console.log(JSON.stringify({ queued: rows.length, after: rows.at(-1)?.id ?? first }));
}
main().catch(error => { console.error(error.name === 'EventProcessingError' ? error.message : 'Recovery failed; inspect database state before retrying'); process.exitCode = 1; }).finally(() => prisma.$disconnect());
