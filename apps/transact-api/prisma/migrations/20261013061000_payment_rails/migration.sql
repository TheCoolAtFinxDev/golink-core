-- These rails are already declared in schema.prisma and queried by the poller.
ALTER TYPE "PspRail" ADD VALUE IF NOT EXISTS 'CPAY';
ALTER TYPE "PspRail" ADD VALUE IF NOT EXISTS 'PAYSLIP';
