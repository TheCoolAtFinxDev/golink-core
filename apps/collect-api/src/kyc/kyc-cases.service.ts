import { BadGatewayException, BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VetxClient, VetxClientError } from '@golink-suite/vetx-client';
import type { KycCaseStatus } from '@golink-suite/vetx-client';
import { PrismaService } from '../prisma/prisma.service';
import { organizationAccessWhere } from '../auth/organization-access';
import type { CollectActor } from '../auth/organization-access';

@Injectable()
export class KycCasesService {
  private readonly vetx: VetxClient;

  constructor(config: ConfigService, private readonly prisma: PrismaService) {
    this.vetx = new VetxClient({
      baseUrl: config.get<string>('VETX_API_URL', 'http://localhost:4003'),
      apiKey: config.getOrThrow<string>('VETX_API_KEY'),
    });
  }

  private async authorizeSubject(actor: CollectActor, externalRef: string | null) {
    const scope = organizationAccessWhere(actor);
    if (!externalRef) throw new NotFoundException('KYC subject not found');
    const [customer, organization] = await Promise.all([
      this.prisma.customer.findFirst({ where: { id: externalRef, organization: scope }, select: { id: true } }),
      this.prisma.organization.findFirst({ where: { id: externalRef, AND: [scope] }, select: { id: true } }),
    ]);
    if (!customer && !organization) throw new NotFoundException('KYC subject not found');
  }

  async findAll(actor: CollectActor, opts: { externalRef?: string; status?: KycCaseStatus; page?: number; pageSize?: number }) {
    if (!opts.externalRef?.trim()) throw new BadRequestException('externalRef is required for a scoped KYC listing');
    await this.authorizeSubject(actor, opts.externalRef);
    const result = await this.vetx.listKycCases(opts);
    if (result.items.some(item => item.externalRef !== opts.externalRef)) {
      throw new BadGatewayException('VetX returned cases outside the requested subject');
    }
    return result;
  }

  async findOne(actor: CollectActor, id: string) {
    organizationAccessWhere(actor);
    try {
      const result = await this.vetx.getKycCase(id);
      await this.authorizeSubject(actor, result.externalRef);
      return result;
    } catch (error) {
      if (error instanceof VetxClientError && error.status === 404) throw new NotFoundException('KYC case not found');
      throw error;
    }
  }
}
