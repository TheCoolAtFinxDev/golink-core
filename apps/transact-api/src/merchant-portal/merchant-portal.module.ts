import { Module } from '@nestjs/common';
import { MerchantAuthModule } from '../merchant-auth/merchant-auth.module';
import { MerchantsModule } from '../merchants/merchants.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { MerchantDevelopersController } from './merchant-developers.controller';
import { MerchantTeamController } from './merchant-team.controller';
import { MerchantTeamService } from './merchant-team.service';
import { MerchantPortalController } from './merchant-portal.controller';
import { MerchantPortalService } from './merchant-portal.service';

@Module({
  imports: [MerchantAuthModule, MerchantsModule, WebhooksModule],
  controllers: [MerchantPortalController, MerchantDevelopersController, MerchantTeamController],
  providers: [MerchantPortalService, MerchantTeamService],
  exports: [MerchantPortalService],
})
export class MerchantPortalModule {}
