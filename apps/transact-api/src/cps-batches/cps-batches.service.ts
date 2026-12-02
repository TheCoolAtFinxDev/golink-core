import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MerchantScope, merchantWhere } from '../auth/merchant-scope';
import { CpsParseStatus } from '../../generated/prisma';
import { CpsInboundProcessingService } from '../psp/cps/cps-inbound-processing.service';
import { CpsBatchGenerationService, GenerateBatchOptions } from '../psp/cps/cps-batch-generation.service';

@Injectable()
export class CpsBatchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inboundProcessing: CpsInboundProcessingService,
    private readonly generation: CpsBatchGenerationService,
  ) {}

  listQueue(merchantId?: MerchantScope) { return this.generation.listQueue(merchantId); }
  generate(options: GenerateBatchOptions) { return this.generation.generate(options); }
  submit(id: string) { return this.generation.submit(id); }
  discard(id: string, reason?: string) { return this.generation.discard(id, reason); }
  getFile(id: string) { return this.generation.getFile(id); }

  async findAll(merchantId?: MerchantScope) {
    return this.prisma.cpsBatch.findMany({
      where: merchantWhere(merchantId),
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        merchant: { select: { id: true, name: true, slug: true } },
        _count: { select: { transactions: true, files: true } },
      },
    });
  }

  async findOne(id: string) {
    const batch = await this.prisma.cpsBatch.findUnique({
      where: { id },
      include: {
        merchant: { select: { id: true, name: true, slug: true } },
        transactions: { include: { statusHistory: true, reconciliation: true } },
        files: true,
      },
    });
    if (!batch) throw new NotFoundException(`CPS batch ${id} not found`);
    return batch;
  }

  async findTransaction(transactionId: string) {
    const transaction = await this.prisma.cpsTransaction.findUnique({
      where: { id: transactionId },
      include: { statusHistory: true, reconciliation: true, batch: true },
    });
    if (!transaction) throw new NotFoundException(`CPS transaction ${transactionId} not found`);
    return transaction;
  }

  /** Inbound files quarantined for operational review — uncorrelated/malformed records or
   *  trailer/control-total mismatches (see CpsInboundProcessingService). */
  async findQuarantined() {
    return this.prisma.cpsFileLog.findMany({
      where: { parseStatus: CpsParseStatus.QUARANTINED },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async reprocessFile(fileLogId: string) {
    return this.inboundProcessing.reprocessFile(fileLogId);
  }
}
