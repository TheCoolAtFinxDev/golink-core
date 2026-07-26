import { Injectable } from '@nestjs/common';
import type { BillSourceMethod } from '../../generated/prisma';
import type { BillProvider, BillQueryParams, BillQueryResult } from './bill-provider.interface';

@Injectable()
export class CollectUploadBillProvider implements BillProvider {
  readonly method: BillSourceMethod = 'COLLECT_UPLOAD';

  // Default method: bills only ever arrive via POST /bills (manual entry or file upload by
  // PSO/Biller staff). There is nothing to fetch on demand.
  async queryBill(_params: BillQueryParams): Promise<BillQueryResult> {
    return {
      found: false,
      bills: [],
      failureReason: 'Biller uses manual Collect upload — no on-demand query available',
    };
  }
}
