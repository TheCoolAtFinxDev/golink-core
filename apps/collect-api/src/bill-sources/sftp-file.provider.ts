import { Injectable, Logger } from '@nestjs/common';
import type { BillSourceMethod } from '../../generated/prisma';
import type { BillProvider, BillQueryParams, BillQueryResult } from './bill-provider.interface';

// Config shape mirrors transact-api's CpsConfig (apps/transact-api/src/psp/cps/cps.types.ts) —
// same SFTP connection/path fields, stored in BillSourceConfig.config.
export interface SftpFileConfig {
  sftpHost: string;
  sftpPort: number;
  sftpUsername: string;
  sftpPassword: string;
  sftpInputPath: string;
  sftpSuccessPath: string;
  sftpFailPath: string;
}

// Shell only, mirroring the Nedbank CPS provider's Phase-3 precedent
// (apps/transact-api/src/psp/cps/cps.provider.ts): bills for this method arrive
// asynchronously via a scheduled SFTP file poll, not an on-demand query. The real
// SFTP client + file parsing is a later phase.
@Injectable()
export class SftpFileBillProvider implements BillProvider {
  readonly method: BillSourceMethod = 'SFTP_FILE';
  private readonly logger = new Logger(SftpFileBillProvider.name);

  async queryBill(params: BillQueryParams): Promise<BillQueryResult> {
    this.logger.log(`SFTP bill source is shell-only; no on-demand query for biller=${params.billerId}`);
    return {
      found: false,
      bills: [],
      failureReason: 'Biller uses SFTP file ingestion — bills arrive via scheduled poll, not on-demand query',
    };
  }
}
