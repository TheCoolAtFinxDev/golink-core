/**
 * One-off bootstrap script: upserts a single SystemUser with a known password
 * so the collect-portal login flow has something to authenticate against.
 * Not a general seeding framework — collect-api has no SystemUser CRUD yet.
 *
 * Usage:
 *   node apps/collect-api/prisma/seed-system-user.js [email] [password]
 * Defaults: admin@golink.co.ls / changeme123
 */
require('dotenv').config({ path: 'apps/collect-api/.env' });
const bcrypt = require('bcrypt');
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] || 'admin@golink.co.ls';
  const password = process.argv[3] || 'changeme123';
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.systemUser.upsert({
    where: { email },
    update: { passwordHash, isActive: true },
    create: { email, name: 'Collect Admin', passwordHash, isActive: true },
  });

  console.log(`SystemUser ready: ${user.email} (id: ${user.id})`);
  console.log(`Login with password: ${password}`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
