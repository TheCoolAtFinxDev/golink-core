import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { apiKeyPrefix } from './key-environment';

export interface VetxClientContext {
  clientId: string;
  clientName: string;
}

declare module 'express' {
  interface Request {
    vetxClient?: VetxClientContext;
  }
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const apiKey = request.headers['x-api-key'];

    if (!apiKey || typeof apiKey !== 'string') {
      throw new UnauthorizedException('Missing X-Api-Key header');
    }

    // Key format: vtx_live_PPPPPPPP<random> (production) or vtx_test_PPPPPPPP<random> (sandbox)
    //                       ^---8 char prefix starts at index 9 — same length for both prefixes
    if (!apiKey.startsWith('vtx_live_') && !apiKey.startsWith('vtx_test_')) {
      throw new UnauthorizedException('Invalid API key format');
    }
    if (apiKey.length < 17) throw new UnauthorizedException('Invalid API key');
    if (!apiKey.startsWith(apiKeyPrefix())) {
      throw new UnauthorizedException(`This VetX environment only accepts ${apiKeyPrefix()} keys`);
    }

    const keyPrefix = apiKey.slice(9, 17);

    const client = await this.prisma.vetxClient.findFirst({
      where: { keyPrefix, isActive: true },
    });

    if (!client || !(await bcrypt.compare(apiKey, client.keyHash))) {
      throw new UnauthorizedException('Invalid API key');
    }

    await this.prisma.vetxClient.update({
      where: { id: client.id },
      data: { lastUsedAt: new Date() },
    });

    request.vetxClient = {
      clientId: client.id,
      clientName: client.name,
    };

    return true;
  }
}
