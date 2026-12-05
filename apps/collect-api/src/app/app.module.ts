import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { EventsModule } from '../events/events.module';
import { CustomersModule } from '../customers/customers.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { BillsModule } from '../bills/bills.module';
import { BillSourcesModule } from '../bill-sources/bill-sources.module';
import { PaymentsModule } from '../payments/payments.module';
import { KycCasesModule } from '../kyc/kyc-cases.module';

const envFilePath = process.env['NODE_ENV'] === 'sandbox'
  ? 'apps/collect-api/.env.sandbox'
  : 'apps/collect-api/.env';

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
    // Keep sandbox isolated from the default runtime profile.
    ConfigModule.forRoot({ envFilePath, isGlobal: true, validate: validateEnvironment }),
    PrismaModule,
    AuthModule,
    EventsModule,
    CustomersModule,
    OrganizationsModule,
    BillsModule,
    BillSourcesModule,
    PaymentsModule,
    KycCasesModule,
  ],
})
export class AppModule {}
