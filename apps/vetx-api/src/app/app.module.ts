import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { APP_GUARD } from '@nestjs/core';
import { RateLimitGuard } from '../common/rate-limit';
import { PrismaModule } from '../prisma/prisma.module';
import { AuthModule } from '../auth/auth.module';
import { KycCasesModule } from '../kyc-cases/kyc-cases.module';
import { DocumentRequirementsModule } from '../document-requirements/document-requirements.module';
import { StaffAuthModule } from '../staff-auth/staff-auth.module';
import { ClientAuthModule } from '../client-auth/client-auth.module';
import { AdminModule } from '../admin/admin.module';
import { ClientPortalModule } from '../client-portal/client-portal.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { VerificationTiersModule } from '../verification-tiers/verification-tiers.module';
import { HealthModule } from '../health/health.module';
import { AuditModule } from '../audit/audit';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: 'apps/vetx-api/.env', isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    KycCasesModule,
    DocumentRequirementsModule,
    StaffAuthModule,
    ClientAuthModule,
    AdminModule,
    ClientPortalModule,
    WebhooksModule,
    VerificationTiersModule,
    HealthModule,
    AuditModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: RateLimitGuard }],
})
export class AppModule {}
