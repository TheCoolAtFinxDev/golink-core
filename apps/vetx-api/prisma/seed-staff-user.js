/**
 * Create or reset a VetX staff user.
 *
 * Usage:
 *   node apps/vetx-api/prisma/seed-staff-user.js <email> <password-file> [name]
 *
 * A strong random password is generated and written to <password-file>
 * (mode 600); it is never printed. To set a chosen password instead, put it in
 * STAFF_PASSWORD (min 14 characters). Resetting also clears any lockout.
 */
require('dotenv').config({ path: 'apps/vetx-api/.env' });
const fs = require('node:fs');
const crypto = require('node:crypto');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('../generated/prisma');

const KNOWN_WEAK = ['changeme123', 'password', 'admin123'];

async function main() {
  const [email, passwordFile, name = 'VetX Admin'] = process.argv.slice(2);
  if (!email || !passwordFile) {
    console.error('Usage: seed-staff-user.js <email> <password-file> [name]');
    process.exit(2);
  }
  const password = process.env.STAFF_PASSWORD || crypto.randomBytes(18).toString('base64url');
  if (password.length < 14 || KNOWN_WEAK.includes(password.toLowerCase())) {
    console.error('STAFF_PASSWORD must be at least 14 characters and not a known default');
    process.exit(2);
  }

  const prisma = new PrismaClient();
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.vetxSystemUser.upsert({
      where: { email: email.toLowerCase() },
      update: { passwordHash, isActive: true, failedLoginCount: 0, lockedUntil: null },
      create: { email: email.toLowerCase(), name, passwordHash, isActive: true, isSuperAdmin: true },
    });
    fs.writeFileSync(passwordFile, password + '\n', { mode: 0o600 });
    fs.chmodSync(passwordFile, 0o600);
    console.log(`VetxSystemUser ready: ${user.email} (id: ${user.id}); password written to ${passwordFile}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
