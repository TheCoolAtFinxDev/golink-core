/**
 * One-off bootstrap script: upserts a single VetxSystemUser with a known
 * password so the staff admin API has something to authenticate against.
 *
 * Usage:
 *   node apps/vetx-api/prisma/seed-staff-user.js [email] [password]
 * Defaults: admin@golink.co.ls / changeme123
 */
require('dotenv').config({ path: 'apps/vetx-api/.env' });
const bcrypt = require('bcrypt');
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] || 'admin@golink.co.ls';
  const password = process.argv[3] || 'changeme123';
  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.vetxSystemUser.upsert({
    where: { email },
    update: { passwordHash, isActive: true },
    create: { email, name: 'VetX Admin', passwordHash, isActive: true, isSuperAdmin: true },
  });

  console.log(`VetxSystemUser ready: ${user.email} (id: ${user.id})`);
  console.log(`Login with password: ${password}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
