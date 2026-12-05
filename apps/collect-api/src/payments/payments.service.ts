import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(actor: CollectActor, opts: { billId?: string; status?: string; rail?: string; page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? opts.pageSize : 20;
    const where = {
      bill: { organization: organizationAccessWhere(actor) },
      billId: opts.billId,
      status: opts.status,
      rail: opts.rail,
    };
    const [items, total] = await Promise.all([
      this.prisma.paymentProjection.findMany({
        where,
        include: { bill: true },
        orderBy: { occurredAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.paymentProjection.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }

  async findOne(actor: CollectActor, id: string) {
    const payment = await this.prisma.paymentProjection.findFirst({
      where: { id, bill: { organization: organizationAccessWhere(actor) } },
      include: { bill: true },
    });
    if (!payment) throw new NotFoundException(`Payment ${id} not found`);
    return payment;
  }
}
