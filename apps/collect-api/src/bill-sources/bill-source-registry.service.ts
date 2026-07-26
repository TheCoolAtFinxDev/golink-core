import { Injectable } from '@nestjs/common';
import type { BillProvider } from './bill-provider.interface';
import type { BillSourceMethod } from '../../generated/prisma';
import { CollectUploadBillProvider } from './collect-upload.provider';
import { QueryApiBillProvider } from './query-api.provider';
import { SftpFileBillProvider } from './sftp-file.provider';

@Injectable()
export class BillSourceRegistryService {
  private readonly providers: Record<BillSourceMethod, BillProvider>;

  constructor(
    collectUpload: CollectUploadBillProvider,
    queryApi: QueryApiBillProvider,
    sftpFile: SftpFileBillProvider,
  ) {
    this.providers = {
      COLLECT_UPLOAD: collectUpload,
      QUERY_API: queryApi,
      SFTP_FILE: sftpFile,
    };
  }

  get(method: BillSourceMethod): BillProvider {
    return this.providers[method];
  }
}
