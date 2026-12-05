/**
 * One-off bootstrap script: upserts a demo identity user, an organization,
 * an OWNER membership and one sample entitlement so the identity-api flows
 * can be exercised locally. Not a general seeding framework — users are
 * normally provisioned just-in-time from WSO2 tokens on first login.
 *
 * Usage:
 *   node apps/identity-api/prisma/seed-identity.js [email] [orgCode]
 * Defaults: admin@golink.co.ls / golink-internal
 */
require('dotenv').config({ path: 'apps/identity-api/.env' });
const { PrismaClient } = require('../generated/prisma');

const prisma = new PrismaClient();

async function main() {
  const email = (process.argv[2] || 'admin@golink.co.ls').toLowerCase().trim();
  const orgCode = process.argv[3] || 'golink-internal';
  const subject = `seed:${email}`;

  const user = await prisma.user.upsert({
    where: { externalIssuer_externalSubject: { externalIssuer: 'local', externalSubject: subject } },
    update: { isActive: true, email },
    create: { externalIssuer: 'local', externalSubject: subject, email, displayName: 'Identity Admin' },
  });

  const organization = await prisma.organization.upsert({
    where: { code: orgCode },
    update: { isActive: true },
    create: { name: 'GoLink Internal', code: orgCode, contactEmail: email },
  });

  const membership = await prisma.membership.upsert({
    where: { organizationId_userId: { organizationId: organization.id, userId: user.id } },
    update: { role: 'OWNER', isActive: true },
    create: { organizationId: organization.id, userId: user.id, role: 'OWNER', isPrimary: true },
  });

  const existing = await prisma.entitlement.findFirst({
    where: { service: 'IDENTITY', code: 'organization.create', organizationId: organization.id, membershipId: null },
  });
  const entitlement = existing
    ? await prisma.entitlement.update({ where: { id: existing.id }, data: { isActive: true } })
    : await prisma.entitlement.create({
        data: {
          service: 'IDENTITY',
          code: 'organization.create',
          organizationId: organization.id,
          grantedByUserId: user.id,
        },
      });

  console.log(`User ready: ${user.email} (id: ${user.id})`);
  console.log(`Organization ready: ${organization.code} (id: ${organization.id})`);
  console.log(`Membership ready: ${membership.role} (id: ${membership.id})`);
  console.log(`Entitlement ready: ${entitlement.service}:${entitlement.code} (id: ${entitlement.id})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
