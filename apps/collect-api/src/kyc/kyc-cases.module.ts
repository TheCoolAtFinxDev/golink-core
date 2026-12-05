import { Module } from '@nestjs/common';
import { KycCasesController } from './kyc-cases.controller';
import { KycCasesService } from './kyc-cases.service';

@Module({
  controllers: [KycCasesController],
  providers: [KycCasesService],
})
export class KycCasesModule {}
