import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { timeZoneName } from '../../common/time.util';
import { CpsBatchGenerationService } from './cps-batch-generation.service';
import { CpsInboundProcessingService } from './cps-inbound-processing.service';

@Injectable()
export class CpsSchedulerService {
  private readonly logger = new Logger(CpsSchedulerService.name);
  private polling = false;
  private generating = false;

  constructor(
    private readonly inboundProcessingService: CpsInboundProcessingService,
    private readonly batchGeneration: CpsBatchGenerationService,
  ) {}

  @Cron(process.env.CPS_POLL_CRON ?? '*/2 * * * *')
  async pollInbound() {
    if (this.polling) {
      this.logger.warn('CPS inbound poll already running — skipping tick');
      return;
    }
    this.polling = true;
    try {
      await this.inboundProcessingService.pollAndProcessAll();
    } catch (err: unknown) {
      this.logger.error(`CPS inbound poll failed: ${(err as Error).message}`);
    } finally {
      this.polling = false;
    }
  }

  /**
   * Scheduled release of queued CPS items: one file per merchant with items due today, generated
   * and uploaded. Off unless CPS_BATCH_AUTO_ENABLED=true so files are only produced on demand
   * ("Generate now") while Nedbank is still validating files by email.
   */
  @Cron(process.env.CPS_BATCH_CRON ?? '0 7 * * 1-5', { timeZone: timeZoneName() })
  async generateDueBatches() {
    if ((process.env.CPS_BATCH_AUTO_ENABLED ?? 'false').toLowerCase() !== 'true') return;
    if (this.generating) {
      this.logger.warn('CPS batch generation already running — skipping tick');
      return;
    }
    this.generating = true;
    try {
      const merchantIds = await this.batchGeneration.merchantsWithDueItems();
      for (const merchantId of merchantIds) {
        try {
          const result = await this.batchGeneration.generate({ merchantId, upload: true, triggeredBy: 'scheduler' });
          this.logger.log(`Scheduled CPS file ${result.fileName} merchant=${merchantId} items=${result.totalTransactions} uploaded=${result.uploaded}${result.uploadError ? ` error=${result.uploadError}` : ''}`);
        } catch (err: unknown) {
          this.logger.error(`Scheduled CPS generation failed merchant=${merchantId}: ${(err as Error).message}`);
        }
      }
    } finally {
      this.generating = false;
    }
  }
}
