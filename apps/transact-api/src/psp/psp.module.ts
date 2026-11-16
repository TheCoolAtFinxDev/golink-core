import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { WebhooksModule } from '../webhooks/webhooks.module';
import { IveriPaymentProvider } from './iveri/iveri.provider';
import { MpesaPaymentProvider } from './mpesa/mpesa.provider';
import { EcocashPaymentProvider } from './ecocash/ecocash.provider';
import { CpsPaymentProvider } from './cps/cps.provider';
import { CpsFileBuilderService } from './cps/cps-file-builder.service';
import { CpsFileParserService } from './cps/cps-file-parser.service';
import { CpsSftpService } from './cps/cps-sftp.service';
import { CpsInboundProcessingService } from './cps/cps-inbound-processing.service';
import { CpsSchedulerService } from './cps/cps-scheduler.service';
import { CpsBatchGenerationService } from './cps/cps-batch-generation.service';
import { CpayPaymentProvider } from './cpay/cpay.provider';
import { PayslipPaymentProvider } from './payslip/payslip.provider';
import { PspSessionCacheService } from './psp-session-cache.service';
import { PspRegistryService } from './psp-registry.service';

@Module({
  imports: [EventsModule, WebhooksModule],
  providers: [
    PspSessionCacheService,
    IveriPaymentProvider,
    MpesaPaymentProvider,
    EcocashPaymentProvider,
    CpsPaymentProvider,
    CpsFileBuilderService,
    CpsFileParserService,
    CpsSftpService,
    CpsInboundProcessingService,
    CpsBatchGenerationService,
    CpsSchedulerService,
    CpayPaymentProvider,
    PayslipPaymentProvider,
    PspRegistryService,
  ],
  exports: [PspRegistryService, PspSessionCacheService, CpsFileBuilderService, CpsFileParserService, CpsSftpService, CpsInboundProcessingService, CpsBatchGenerationService],
})
export class PspModule {}
