/**
 * One-off bootstrap script: provisions VetxClient rows for Golink's own
 * internal callers so they have a real API key to authenticate with.
 * Re-running is safe — existing clients are left untouched, only missing
 * ones are created (with a freshly printed key).
 *
 * Usage:
 *   node apps/vetx-api/prisma/seed-clients.js
 */
require('dotenv').config({ path: 'apps/vetx-api/.env' });
const bcrypt = require('bcrypt');
const { randomBytes } = require('node:crypto');
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

const INTERNAL_CLIENTS = [
  { name: 'Golink Transact' },
  // Fronts Golink Connect, which has no direct VetX credentials of its own yet.
  { name: 'Golink Collect' },
];

async function provision(name) {
  const existing = await prisma.vetxClient.findFirst({ where: { name } });
  if (existing) {
    console.log(`Skipping "${name}" — already provisioned (id: ${existing.id})`);
    return;
  }

  const env = process.env.NODE_ENV === 'production' ? 'live' : 'test';
  const randomPart = randomBytes(20).toString('base64url').slice(0, 32);
  const rawKey = `vtx_${env}_${randomPart}`;
  const keyPrefix = randomPart.slice(0, 8);
  const keyHash = await bcrypt.hash(rawKey, 10);

  const client = await prisma.vetxClient.create({
    data: { name, type: 'INTERNAL', keyHash, keyPrefix },
  });

  console.log(`Provisioned "${name}" (id: ${client.id})`);
  console.log(`  API key (shown once): ${rawKey}`);
}

async function main() {
  for (const { name } of INTERNAL_CLIENTS) {
    await provision(name);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
