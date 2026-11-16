import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';
import { toCsv } from '../common/csv';
import { MerchantPaymentsQueryDto } from './dto/merchant-payments-query.dto';

const EXPORT_LIMIT = 10_000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const toMinor = (amount: Prisma.Decimal | number | null | undefined) => Math.round(Number(amount ?? 0) * 100);

// What a merchant sees of a payment. Execution request/response payloads are
// deliberately excluded: they can hold provider credentials and card data.
const paymentSelect = {
  id: true,
  direction: true,
  rail: true,
  status: true,
  amount: true,
  currency: true,
  sourceReference: true,
  description: true,
  metadata: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.PaymentInstructionSelect;

type PaymentRow = Prisma.PaymentInstructionGetPayload<{ select: typeof paymentSelect }>;

function present(p: PaymentRow) {
  const { amount, ...rest } = p;
  return { ...rest, amountMinor: toMinor(amount) };
}

@Injectable()
export class MerchantPortalService {
  constructor(private readonly prisma: PrismaService) {}

  async listPayments(merchantId: string, q: MerchantPaymentsQueryDto) {
    const page = Math.max(1, Number(q.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Number(q.pageSize ?? 25)));
    const where = this.where(merchantId, q);
    const [items, total] = await Promise.all([
      this.prisma.paymentInstruction.findMany({
        where,
        select: paymentSelect,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.paymentInstruction.count({ where }),
    ]);
    return { items: items.map(present), total, page, pageSize };
  }

  async getPayment(merchantId: string, id: string) {
    const payment = await this.prisma.paymentInstruction.findFirst({
      where: { id, merchantId },
      select: {
        ...paymentSelect,
        executions: {
          orderBy: { attempt: 'asc' },
          select: { attempt: true, status: true, pspReference: true, executedAt: true, completedAt: true },
        },
        splits: { select: { merchantId: true, amountMinor: true, description: true, status: true } },
      },
    });
    if (!payment) throw new NotFoundException(`Payment ${id} not found`);
    const { executions, splits, ...rest } = payment;
    return { ...present(rest), attempts: executions, splits };
  }

  async exportPayments(merchantId: string, q: MerchantPaymentsQueryDto): Promise<string> {
    const rows = await this.prisma.paymentInstruction.findMany({
      where: this.where(merchantId, q),
      select: paymentSelect,
      orderBy: { createdAt: 'desc' },
      take: EXPORT_LIMIT,
    });
    return toCsv(
      ['id', 'createdAt', 'direction', 'rail', 'status', 'amountMinor', 'currency', 'sourceReference', 'description'],
      rows.map((p) => [
        p.id,
        p.createdAt,
        p.direction,
        p.rail,
        p.status,
        toMinor(p.amount),
        p.currency,
        p.sourceReference,
        p.description,
      ]),
    );
  }

  /** Dashboard figures for a period (default: last 30 days). Volume counts SUCCEEDED payments only. */
  async summary(merchantId: string, from?: string, to?: string) {
    const period = {
      from: from ? new Date(from) : new Date(Date.now() - 30 * 24 * 3600 * 1000),
      to: to ? new Date(to) : new Date(),
    };
    const where: Prisma.PaymentInstructionWhereInput = { merchantId, createdAt: { gte: period.from, lte: period.to } };

    const [byStatus, byRail] = await Promise.all([
      this.prisma.paymentInstruction.groupBy({
        by: ['status', 'currency'],
        where,
        _count: { _all: true },
        _sum: { amount: true },
      }),
      this.prisma.paymentInstruction.groupBy({
        by: ['rail', 'status', 'currency'],
        where,
        _count: { _all: true },
        _sum: { amount: true },
      }),
    ]);

    const count = (status?: string) =>
      byStatus.filter((r) => !status || r.status === status).reduce((n, r) => n + r._count._all, 0);
    const total = count();
    const succeeded = count('SUCCEEDED');
    const failed = count('FAILED');
    const decided = succeeded + failed;

    const volume: Record<string, number> = {};
    for (const r of byStatus.filter((r) => r.status === 'SUCCEEDED')) {
      volume[r.currency] = (volume[r.currency] ?? 0) + toMinor(r._sum.amount);
    }

    const rails = new Map<
      string,
      { rail: string; count: number; succeeded: number; failed: number; volumeMinor: Record<string, number> }
    >();
    for (const r of byRail) {
      const entry = rails.get(r.rail) ?? { rail: r.rail, count: 0, succeeded: 0, failed: 0, volumeMinor: {} };
      entry.count += r._count._all;
      if (r.status === 'SUCCEEDED') {
        entry.succeeded += r._count._all;
        entry.volumeMinor[r.currency] = (entry.volumeMinor[r.currency] ?? 0) + toMinor(r._sum.amount);
      }
      if (r.status === 'FAILED') entry.failed += r._count._all;
      rails.set(r.rail, entry);
    }

    return {
      period,
      total,
      succeeded,
      failed,
      inProgress: count('PENDING') + count('PROCESSING'),
      // Of payments that reached an outcome; null when none have.
      successRate: decided ? succeeded / decided : null,
      volumeMinor: volume,
      byRail: [...rails.values()].sort((a, b) => b.count - a.count),
    };
  }

  private where(merchantId: string, q: MerchantPaymentsQueryDto): Prisma.PaymentInstructionWhereInput {
    const search = q.q?.trim();
    return {
      merchantId,
      ...(q.status ? { status: q.status } : {}),
      ...(q.rail ? { rail: q.rail } : {}),
      ...(q.direction ? { direction: q.direction } : {}),
      ...(q.from || q.to
        ? { createdAt: { ...(q.from ? { gte: new Date(q.from) } : {}), ...(q.to ? { lte: new Date(q.to) } : {}) } }
        : {}),
      ...(search
        ? {
            OR: [
              ...(UUID.test(search) ? [{ id: search }] : []),
              { sourceReference: { contains: search, mode: 'insensitive' as const } },
            ],
          }
        : {}),
    };
  }
}
