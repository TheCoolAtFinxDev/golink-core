import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { DocumentRequirementsModule } from '../document-requirements/document-requirements.module';
import { VerificationTiersModule } from '../verification-tiers/verification-tiers.module';
import { KycCasesController } from './kyc-cases.controller';
import { KycCasesService } from './kyc-cases.service';

@Module({
  imports: [AuthModule, WebhooksModule, DocumentRequirementsModule, VerificationTiersModule],
  controllers: [KycCasesController],
  providers: [KycCasesService],
  exports: [KycCasesService],
})
export class KycCasesModule {}
