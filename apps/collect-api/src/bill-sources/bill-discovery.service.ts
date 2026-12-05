import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere, scopedResult } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';

import { BillSourceRegistryService } from './bill-source-registry.service';

@Injectable()
export class BillDiscoveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly registry: BillSourceRegistryService,
  ) {}

  // The hook a future Golink Connect "Bill Discovery" feature will call. For QUERY_API billers
  // this pulls the freshest bill on demand; for COLLECT_UPLOAD/SFTP_FILE billers there is no
  // synchronous fetch, so it just returns whatever is already on file in Collect.
  async discoverBill(actor: CollectActor, billerId: string, opts: { customerRef?: string; externalBillId?: string }) {
    const biller = await this.prisma.biller.findUnique({ where: { id: billerId, organization: organizationAccessWhere(actor, true) } });
    if (!biller) throw new NotFoundException(`Biller ${billerId} not found`);

    if (biller.activeSourceMethod !== 'QUERY_API') {
      if (!opts.externalBillId) {
        return { discovered: false, bill: null };
      }
      const bill = await this.prisma.bill.findUnique({ where: { externalBillId: opts.externalBillId, billerId, organization: organizationAccessWhere(actor) } });
      return { discovered: false, bill };
    }

    const sourceConfig = await this.prisma.billSourceConfig.findUnique({
      where: { billerId_method: { billerId, method: 'QUERY_API' } },
    });
    if (!sourceConfig || !sourceConfig.isActive) {
      throw new NotFoundException(`No active QUERY_API source config for biller ${billerId}`);
    }

    const provider = this.registry.get('QUERY_API');
    const result = await provider.queryBill({
      billerId,
      customerRef: opts.customerRef,
      externalBillId: opts.externalBillId,
      config: sourceConfig.config as Record<string, unknown>,
    });

    if (!result.found || result.bills.length === 0) {
      return { discovered: false, bill: null, failureReason: result.failureReason };
    }

    // Upsert each discovered bill, matched on externalBillId — Collect stays the freshest copy.
    const upserted = await Promise.all(
      result.bills.map(b =>
        scopedResult(this.prisma.bill.upsert({
          where: { externalBillId: b.externalBillId, billerId, organization: organizationAccessWhere(actor, true) },
          create: {
            externalBillId: b.externalBillId,
            organization: { connect: { id: biller.organizationId, AND: [organizationAccessWhere(actor, true)] } },
            biller: { connect: { id: billerId, organizationId: biller.organizationId, organization: organizationAccessWhere(actor, true) } },
            amount: b.amount,
            currency: b.currency,
            description: b.description,
          },
          update: {
            amount: b.amount,
            currency: b.currency,
            description: b.description,
          },
        })),
      ),
    );

    return { discovered: true, bill: upserted[0], bills: upserted };
  }
}
