import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { VerificationTiersModule } from '../verification-tiers/verification-tiers.module';
import { DocumentRequirementsController } from './document-requirements.controller';
import { DocumentRequirementsService } from './document-requirements.service';

@Module({
  imports: [AuthModule, VerificationTiersModule],
  controllers: [DocumentRequirementsController],
  providers: [DocumentRequirementsService],
  exports: [DocumentRequirementsService],
})
export class DocumentRequirementsModule {}
