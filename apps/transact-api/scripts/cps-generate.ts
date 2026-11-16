/**
 * Ops CLI — "Generate now" for Nedbank CPS without going through the admin HTTP API.
 * Runs the same CpsBatchGenerationService the portal and scheduler use, in the API's own
 * environment (DATABASE_URL, CPS_SFTP_*, CPS_LOCAL_ARCHIVE_DIR). Run inside the API container:
 *
 *   npx ts-node -T -P apps/transact-api/tsconfig.app.json apps/transact-api/scripts/cps-generate.ts \
 *     --merchant <merchantId> [--date YYYY-MM-DD] [--no-upload] [--submit <batchId>] [--queue]
 */
import { PrismaService } from '../src/prisma/prisma.service';
import { CpsBatchGenerationService } from '../src/psp/cps/cps-batch-generation.service';
import { CpsFileBuilderService } from '../src/psp/cps/cps-file-builder.service';
import { CpsSftpService } from '../src/psp/cps/cps-sftp.service';

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

async function main() {
  const prisma = new PrismaService();
  await prisma.$connect();
  const service = new CpsBatchGenerationService(prisma, new CpsFileBuilderService(), new CpsSftpService());
  try {
    const merchantId = arg('merchant');
    if (process.argv.includes('--queue')) {
      console.table((await service.listQueue(merchantId)).map((q) => ({ merchant: q.merchantName, date: q.actionDate, name: q.destinationAccountName, account: q.destinationAccount, amount: q.amount.toString(), ref: q.narrative })));
      return;
    }
    const submitId = arg('submit');
    if (submitId) {
      console.log(JSON.stringify(await service.submit(submitId), null, 2));
      return;
    }
    if (!merchantId) throw new Error('--merchant <merchantId> is required');
    const result = await service.generate({
      merchantId,
      actionDate: arg('date'),
      upload: !process.argv.includes('--no-upload'),
      triggeredBy: `cli:${process.env.USER ?? 'ops'}`,
    });
    console.log(JSON.stringify(result, null, 2));
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(`cps-generate failed: ${(err as Error).message}`);
  process.exit(1);
});
