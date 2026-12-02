import { Prisma } from '../../generated/prisma';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { MerchantScope } from '../auth/merchant-scope';
import type { CreateMerchantDto, UpdateMerchantDto } from './dto/create-merchant.dto';
import type { CreatePspConfigDto } from './dto/create-psp-config.dto';
import type { CreateApiClientDto } from './dto/create-api-client.dto';

@Injectable()
export class MerchantsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMerchantDto) {
    const existing = await this.prisma.merchant.findUnique({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException(`Merchant with slug "${dto.slug}" already exists`);
    return this.prisma.merchant.create({ data: { name: dto.name, slug: dto.slug } });
  }

  async findAll(scope?: MerchantScope) {
    const where = scope === undefined ? undefined : { id: Array.isArray(scope) ? { in: scope } : scope };
    return this.prisma.merchant.findMany({ where, orderBy: { createdAt: 'desc' } });
  }

  async findOne(id: string) {
    const merchant = await this.prisma.merchant.findUnique({
      where: { id },
      include: { pspConfigs: true, apiClients: { select: { id: true, name: true, sourceSystem: true, isActive: true, lastUsedAt: true, createdAt: true } } },
    });
    if (!merchant) throw new NotFoundException(`Merchant ${id} not found`);
    return merchant;
  }

  async update(id: string, dto: UpdateMerchantDto) {
    await this.findOne(id);
    return this.prisma.merchant.update({ where: { id }, data: dto });
  }

  async addPspConfig(merchantId: string, dto: CreatePspConfigDto) {
    await this.findOne(merchantId);
    const existing = await this.prisma.merchantPspConfig.findUnique({
      where: { merchantId_rail: { merchantId, rail: dto.rail } },
    });
    // A masked value ('••••••••', as shown to scoped users) means "keep what is stored" — never save the mask.
    const config = keepMaskedSecrets(dto.config as Record<string, unknown>, existing?.config as Record<string, unknown> | undefined);
    if (existing) {
      return this.prisma.merchantPspConfig.update({
        where: { merchantId_rail: { merchantId, rail: dto.rail } },
        data: { config: config as Prisma.InputJsonObject, isActive: dto.isActive ?? true },
      });
    }
    return this.prisma.merchantPspConfig.create({
      data: { merchantId, rail: dto.rail, config: config as Prisma.InputJsonObject, isActive: dto.isActive ?? true },
    });
  }

  async generateApiKey(merchantId: string, dto: CreateApiClientDto): Promise<{ client: object; rawKey: string }> {
    await this.findOne(merchantId);
    const randomPart = randomBytes(20).toString('base64url').slice(0, 32);
    const prefix = process.env['NODE_ENV'] === 'production' ? 'glk_live_' : 'glk_test_';
    const rawKey = `${prefix}${randomPart}`;
    const keyPrefix = randomPart.slice(0, 8);
    const keyHash = await bcrypt.hash(rawKey, 10);

    const client = await this.prisma.apiClient.create({
      data: {
        merchantId,
        name: dto.name,
        sourceSystem: dto.sourceSystem,
        keyHash,
        keyPrefix,
      },
      select: { id: true, name: true, sourceSystem: true, keyPrefix: true, isActive: true, createdAt: true },
    });

    return { client, rawKey };
  }

  async revokeApiKey(merchantId: string, clientId: string) {
    const client = await this.prisma.apiClient.findFirst({ where: { id: clientId, merchantId } });
    if (!client) throw new NotFoundException(`ApiClient ${clientId} not found`);
    return this.prisma.apiClient.update({ where: { id: clientId }, data: { isActive: false } });
  }

  async suspend(id: string) {
    await this.findOne(id);
    return this.prisma.merchant.update({ where: { id }, data: { status: 'SUSPENDED' } });
  }

  async unsuspend(id: string) {
    await this.findOne(id);
    return this.prisma.merchant.update({ where: { id }, data: { status: 'ACTIVE' } });
  }
}

const MASK = '••••••••';

/** Replaces masked values with the stored ones; rejects a mask with nothing stored behind it. */
export function keepMaskedSecrets(
  incoming: Record<string, unknown>,
  stored: Record<string, unknown> | undefined,
  path = 'config',
): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(incoming ?? {}).map(([k, v]) => {
      const prev = stored?.[k];
      if (v === MASK) {
        if (prev === undefined || prev === null || prev === MASK) {
          throw new BadRequestException(`${path}.${k} is masked but no stored value exists — enter the real value`);
        }
        return [k, prev];
      }
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        return [k, keepMaskedSecrets(v as Record<string, unknown>, prev as Record<string, unknown> | undefined, `${path}.${k}`)];
      }
      return [k, v];
    }),
  );
}
