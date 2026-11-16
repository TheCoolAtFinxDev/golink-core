/**
 * Sandbox-only ops CLI: give a developer/tester their own portal login (merchant membership + role)
 * and their own API key on a merchant, using the same services the admin portal uses.
 * Prints the generated credentials as JSON on stdout — redirect it straight into a 0600 file.
 *
 *   npx ts-node -T -P apps/transact-api/tsconfig.app.json apps/transact-api/scripts/sandbox-onboard-user.ts \
 *     --email someone@example.com --name "Full Name" --merchant <merchantId> [--role OPERATOR] [--key-name "Label"]
 */
import { randomBytes } from 'node:crypto';
import { PrismaService } from '../src/prisma/prisma.service';
import { UsersService } from '../src/users/users.service';
import { MerchantsService } from '../src/merchants/merchants.service';
import { SourceSystemDto } from '../src/merchants/dto/create-api-client.dto';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  if (process.env.NODE_ENV !== 'sandbox') throw new Error(`Refusing to run with NODE_ENV=${process.env.NODE_ENV} — sandbox only`);
  const email = arg('email');
  const name = arg('name');
  const merchantId = arg('merchant');
  if (!email || !name || !merchantId) throw new Error('--email, --name and --merchant are required');
  const role = arg('role') ?? 'OPERATOR';

  const prisma = new PrismaService();
  await prisma.$connect();
  try {
    const merchant = await prisma.merchant.findUniqueOrThrow({ where: { id: merchantId }, select: { id: true, name: true } });
    const password = randomBytes(12).toString('base64url'); // 16 chars
    const actor = { id: 'cli', email: 'cli@sandbox', isSuperAdmin: true, permissions: [] } as never;

    const user = await new UsersService(prisma).create(actor, {
      email, name, password, isActive: true,
      memberships: [{ organizationId: merchant.id, role, isPrimary: true, isActive: true }],
    } as never);

    const { client, rawKey } = await new MerchantsService(prisma).generateApiKey(merchant.id, {
      name: arg('key-name') ?? `${name} (sandbox dev)`,
      sourceSystem: SourceSystemDto.OTHER,
    } as never);

    process.stdout.write(JSON.stringify({ portal: { email, password, role, merchant }, user, apiClient: client, apiKey: rawKey }, null, 2) + '\n');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(`sandbox-onboard-user failed: ${(err as Error).message}`);
  process.exit(1);
});
