import { Module } from '@nestjs/common';
import { StaffAuthModule } from '../staff-auth/staff-auth.module';
import { ClientAuthModule } from '../client-auth/client-auth.module';
import { KycCasesModule } from '../kyc-cases/kyc-cases.module';
import { AdminClientsController } from './admin-clients.controller';
import { AdminClientsService } from './admin-clients.service';
import { AdminKycCasesController } from './admin-kyc-cases.controller';
import { AdminKycCasesService } from './admin-kyc-cases.service';

@Module({
  imports: [StaffAuthModule, ClientAuthModule, KycCasesModule],
  controllers: [AdminClientsController, AdminKycCasesController],
  providers: [AdminClientsService, AdminKycCasesService],
})
export class AdminModule {}
