import { ApprovalsModule } from '../approvals/approvals.module';
import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { PspModule } from '../psp/psp.module';
import { CpsBatchesService } from './cps-batches.service';
import { CpsBatchesController } from './cps-batches.controller';

@Module({
  imports: [ApprovalsModule, PrismaModule, PspModule],
  controllers: [CpsBatchesController],
  providers: [CpsBatchesService],
})
export class CpsBatchesModule {}
