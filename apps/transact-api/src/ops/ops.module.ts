import { Module } from '@nestjs/common';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';
import { PspModule } from '../psp/psp.module';
import { HealthController, OpsController } from './ops.controller';
import { OpsSummaryService } from './ops-summary.service';
import { ReadinessService } from './readiness.service';

@Module({
  imports: [AdminAuthModule, PspModule],
  controllers: [HealthController, OpsController],
  providers: [ReadinessService, OpsSummaryService],
})
export class OpsModule {}
