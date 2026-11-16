/**
 * Rotate a VetxClient's API key by name and write the new raw key to a file
 * (mode 600) instead of printing it, so it never lands in terminal history or
 * logs. The old key stops working immediately — same semantics as the staff
 * admin's POST /admin/clients/:id/rotate-key. The key's live/test label
 * follows NODE_ENV the same way the running service does.
 *
 * Usage:
 *   node apps/vetx-api/prisma/rotate-client-key.js "<client name>" <output file>
 */
require('dotenv').config({ path: 'apps/vetx-api/.env' });
const fs = require('node:fs');
const bcrypt = require('bcrypt');
const { randomBytes } = require('node:crypto');
const { PrismaClient } = require('../generated/prisma');

async function main() {
  const [name, outFile] = process.argv.slice(2);
  if (!name || !outFile) throw new Error('Usage: rotate-client-key.js "<client name>" <output file>');

  const prisma = new PrismaClient();
  try {
    const client = await prisma.vetxClient.findFirst({ where: { name } });
    if (!client) throw new Error(`No VetxClient named "${name}"`);

    const env = process.env.NODE_ENV === 'production' ? 'live' : 'test';
    const randomPart = randomBytes(20).toString('base64url').slice(0, 32);
    const rawKey = `vtx_${env}_${randomPart}`;
    await prisma.vetxClient.update({
      where: { id: client.id },
      data: { keyHash: await bcrypt.hash(rawKey, 10), keyPrefix: randomPart.slice(0, 8) },
    });

    fs.writeFileSync(outFile, `${rawKey}\n`, { mode: 0o600 });
    console.log(`Rotated "${name}" (id: ${client.id}); new ${env} key written to ${outFile}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
