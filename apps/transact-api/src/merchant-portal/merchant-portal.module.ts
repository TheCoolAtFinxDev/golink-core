import { Module } from '@nestjs/common';
import { MerchantAuthModule } from '../merchant-auth/merchant-auth.module';
import { MerchantPortalController } from './merchant-portal.controller';
import { MerchantPortalService } from './merchant-portal.service';

@Module({
  imports: [MerchantAuthModule],
  controllers: [MerchantPortalController],
  providers: [MerchantPortalService],
  exports: [MerchantPortalService],
})
export class MerchantPortalModule {}
