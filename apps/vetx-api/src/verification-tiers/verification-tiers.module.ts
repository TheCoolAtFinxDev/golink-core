import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { VerificationTiersController } from './verification-tiers.controller';
import { VerificationTiersService } from './verification-tiers.service';

@Module({
  imports: [AuthModule],
  controllers: [VerificationTiersController],
  providers: [VerificationTiersService],
  exports: [VerificationTiersService],
})
export class VerificationTiersModule {}
