import { PrismaService } from '../prisma/prisma.service';

/**
 * Integration specs run against a real, disposable Postgres database named
 * by VETX_TEST_DATABASE_URL (never the sandbox's golink_vetx). Without it they
 * are skipped, so a clean checkout still runs the unit suite.
 */
export const TEST_DATABASE_URL = process.env['VETX_TEST_DATABASE_URL'];

export const describeDb = TEST_DATABASE_URL ? describe : describe.skip;

if (TEST_DATABASE_URL && !/_test\b|_test\?/.test(TEST_DATABASE_URL)) {
  throw new Error('VETX_TEST_DATABASE_URL must name a *_test database; refusing to truncate anything else');
}

export function testPrisma(): PrismaService {
  return new PrismaService({ datasources: { db: { url: TEST_DATABASE_URL } } } as never);
}

export async function resetDb(prisma: PrismaService) {
  const rows = await prisma.$queryRaw<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
  if (!rows.length) return;
  const tables = rows.map((r) => `"public"."${r.tablename}"`).join(', ');
  await prisma.$executeRawUnsafe(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`);
}

export async function createClient(prisma: PrismaService, name: string, type: 'INTERNAL' | 'EXTERNAL' = 'EXTERNAL') {
  return prisma.vetxClient.create({
    data: { name, type, keyHash: 'x', keyPrefix: `vtx_test_${name.slice(0, 4).toLowerCase()}` },
  });
}
