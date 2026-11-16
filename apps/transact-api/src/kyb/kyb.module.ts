import { Module } from '@nestjs/common';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';
import { KybController } from './kyb.controller';
import { KybService } from './kyb.service';
import { VetxWebhookController } from './vetx-webhook.controller';

@Module({
  imports: [AdminAuthModule],
  controllers: [KybController, VetxWebhookController],
  providers: [KybService],
})
export class KybModule {}
