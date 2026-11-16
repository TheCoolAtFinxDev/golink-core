import { Injectable } from '@nestjs/common';
import { KycCaseStatus } from '../../generated/prisma';
import { PrismaService } from '../prisma/prisma.service';

// Staff-only cross-tenant listing for support purposes — unlike
// KycCasesService.findAll, clientId here is an optional filter, not a
// mandatory scope. Reads/changes of a single case go through
// KycCasesService with a staff CaseScope so webhooks and the decision audit
// trail apply to staff actions too.
@Injectable()
export class AdminKycCasesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(opts: { clientId?: string; status?: KycCaseStatus; page?: number; pageSize?: number }) {
    const page = opts.page && opts.page > 0 ? opts.page : 1;
    const pageSize = opts.pageSize && opts.pageSize > 0 ? Math.min(opts.pageSize, 100) : 20;
    const where = { clientId: opts.clientId, status: opts.status };
    const [items, total] = await Promise.all([
      this.prisma.kycCase.findMany({
        where,
        include: {
          client: { select: { id: true, name: true } },
          tier: { select: { code: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.kycCase.count({ where }),
    ]);
    return { items, total, page, pageSize };
  }
}
