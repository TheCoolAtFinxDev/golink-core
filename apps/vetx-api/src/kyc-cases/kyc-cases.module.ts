import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { KycCasesController } from './kyc-cases.controller';
import { KycCasesService } from './kyc-cases.service';

@Module({
  imports: [AuthModule, WebhooksModule],
  controllers: [KycCasesController],
  providers: [KycCasesService],
  exports: [KycCasesService],
})
export class KycCasesModule {}
