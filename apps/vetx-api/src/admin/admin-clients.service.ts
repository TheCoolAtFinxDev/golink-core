import { randomBytes } from 'node:crypto';
import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { VetxClientType } from '../../generated/prisma';
import { CreateVetxClientDto } from './dto/admin.dto';

@Injectable()
export class AdminClientsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  private generateKey() {
    const env = this.config.get<string>('NODE_ENV') === 'production' ? 'live' : 'test';
    const randomPart = randomBytes(20).toString('base64url').slice(0, 32);
    return { rawKey: `vtx_${env}_${randomPart}`, keyPrefix: randomPart.slice(0, 8) };
  }

  async create(dto: CreateVetxClientDto) {
    const { rawKey, keyPrefix } = this.generateKey();
    const keyHash = await bcrypt.hash(rawKey, 10);

    const client = await this.prisma.vetxClient.create({
      data: { name: dto.name, type: dto.type ?? VetxClientType.EXTERNAL, keyHash, keyPrefix },
    });

    return { client: this.toDto(client), apiKey: rawKey };
  }

  async list() {
    const clients = await this.prisma.vetxClient.findMany({ orderBy: { createdAt: 'desc' } });
    return clients.map((c) => this.toDto(c));
  }

  async findOne(id: string) {
    const client = await this.prisma.vetxClient.findUnique({ where: { id } });
    if (!client) throw new NotFoundException(`Client ${id} not found`);
    return this.toDto(client);
  }

  async rotateKey(id: string) {
    const existing = await this.prisma.vetxClient.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException(`Client ${id} not found`);

    const { rawKey, keyPrefix } = this.generateKey();
    const keyHash = await bcrypt.hash(rawKey, 10);

    const client = await this.prisma.vetxClient.update({ where: { id }, data: { keyHash, keyPrefix } });
    return { client: this.toDto(client), apiKey: rawKey };
  }

  private toDto(client: {
    id: string;
    name: string;
    type: string;
    isActive: boolean;
    lastUsedAt: Date | null;
    createdAt: Date;
  }) {
    // Never return keyHash/keyPrefix — the raw key is shown once, at issuance/rotation time only.
    const { id, name, type, isActive, lastUsedAt, createdAt } = client;
    return { id, name, type, isActive, lastUsedAt, createdAt };
  }
}
