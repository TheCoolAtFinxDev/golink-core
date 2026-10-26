import { Module } from '@nestjs/common';
import { ClientAuthModule } from '../client-auth/client-auth.module';
import { KycCasesModule } from '../kyc-cases/kyc-cases.module';
import { DocumentRequirementsModule } from '../document-requirements/document-requirements.module';
import { VerificationTiersModule } from '../verification-tiers/verification-tiers.module';
import { ClientPortalController } from './client-portal.controller';

@Module({
  imports: [ClientAuthModule, KycCasesModule, DocumentRequirementsModule, VerificationTiersModule],
  controllers: [ClientPortalController],
})
export class ClientPortalModule {}
