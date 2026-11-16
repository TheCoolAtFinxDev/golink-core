import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { AdminAuthModule } from '../admin-auth/admin-auth.module';
import { MerchantAuthModule } from '../merchant-auth/merchant-auth.module';
import { EventsModule } from '../events/events.module';
import { MerchantsModule } from '../merchants/merchants.module';
import { KybModule } from '../kyb/kyb.module';
import { MerchantPortalModule } from '../merchant-portal/merchant-portal.module';
import { OpsModule } from '../ops/ops.module';
import { PaymentsModule } from '../payments/payments.module';
import { PspModule } from '../psp/psp.module';
import { UsersModule } from '../users/users.module';
import { RolesModule } from '../roles/roles.module';
import { ApprovalsModule } from '../approvals/approvals.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { CpsBatchesModule } from '../cps-batches/cps-batches.module';
import { PaymentLinksModule } from '../payment-links/payment-links.module';
import { PublicPayModule } from '../public-pay/public-pay.module';
import { ThreeDsModule } from '../three-ds/three-ds.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { StoredPaymentMethodsModule } from '../stored-payment-methods/stored-payment-methods.module';
import { PayoutsModule } from '../payouts/payouts.module';
import { MandatesModule } from '../mandates/mandates.module';

const envFilePath = process.env['NODE_ENV'] === 'sandbox'
  ? 'apps/transact-api/.env.sandbox'
  : 'apps/transact-api/.env';

function validateEnvironment(config: Record<string, string | undefined>) {
  if (config.NODE_ENV === 'sandbox') {
    const redisDatabase = new URL(config.REDIS_URL ?? 'redis://localhost:6379/0').pathname.slice(1) || '0';
    if (redisDatabase === '0') {
      throw new Error('Sandbox must use an isolated REDIS_URL database, not Redis database 0');
    }
  }
  return config;
}

@Module({
  imports: [
    // Sandbox must never fall back to the production profile for omitted settings.
    ConfigModule.forRoot({ envFilePath, isGlobal: true, validate: validateEnvironment }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    AdminAuthModule,
    MerchantAuthModule,
    EventsModule,
    PspModule,
    MerchantsModule,
    KybModule,
    MerchantPortalModule,
    OpsModule,
    PaymentsModule,
    UsersModule,
    RolesModule,
    ApprovalsModule,
    OrganizationsModule,
    CpsBatchesModule,
    PaymentLinksModule,
    PublicPayModule,
    ThreeDsModule,
    WebhooksModule,
    SubscriptionsModule,
    StoredPaymentMethodsModule,
    PayoutsModule,
    MandatesModule,
  ],
})
export class AppModule {}
