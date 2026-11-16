import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { MerchantAuthController } from './merchant-auth.controller';
import { MerchantAuthService } from './merchant-auth.service';
import { MerchantJwtGuard } from './merchant-jwt.guard';
import { MerchantJwtStrategy } from './merchant-jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('MERCHANT_JWT_SECRET', 'glk-merchant-jwt-secret-change-in-prod'),
        signOptions: { expiresIn: '8h' },
      }),
    }),
  ],
  controllers: [MerchantAuthController],
  providers: [MerchantAuthService, MerchantJwtStrategy, MerchantJwtGuard],
  exports: [MerchantJwtGuard, MerchantJwtStrategy],
})
export class MerchantAuthModule {}
