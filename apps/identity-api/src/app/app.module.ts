import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../prisma/prisma.module';
import { HealthModule } from '../health/health.module';
import { AuthModule } from '../auth/auth.module';
import { OrganizationsModule } from '../organizations/organizations.module';
import { EntitlementsModule } from '../entitlements/entitlements.module';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: 'apps/identity-api/.env', isGlobal: true }),
    PrismaModule,
    HealthModule,
    AuthModule,
    OrganizationsModule,
    EntitlementsModule,
  ],
})
export class AppModule {}
