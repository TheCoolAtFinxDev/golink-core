import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseEnumPipe,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { WebhookDeliveryStatus } from '../../generated/prisma';
import type { MerchantAuthUser } from '../auth/auth.types';
import { MerchantJwtGuard } from '../merchant-auth/merchant-jwt.guard';
import { MerchantsService } from '../merchants/merchants.service';
import { PrismaService } from '../prisma/prisma.service';
import { WebhooksService } from '../webhooks/webhooks.service';
import { CreateMerchantApiKeyDto, CreateMerchantWebhookDto } from './dto/merchant-developer.dto';

type Req = { user: MerchantAuthUser };

/** API keys and webhook endpoints, managed by the merchant itself. Changes are ADMIN-only; VIEWERs can look. */
@ApiTags('Merchant Portal')
@ApiBearerAuth()
@UseGuards(MerchantJwtGuard)
@Controller('merchant-portal')
export class MerchantDevelopersController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly merchants: MerchantsService,
    private readonly webhooks: WebhooksService,
  ) {}

  @Get('api-keys')
  @ApiOperation({ summary: 'List API keys (prefix only — the full key is shown once, when created)' })
  listKeys(@Req() req: Req) {
    return this.prisma.apiClient.findMany({
      where: { merchantId: req.user.merchantId },
      select: {
        id: true,
        name: true,
        sourceSystem: true,
        keyPrefix: true,
        isActive: true,
        lastUsedAt: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  @Post('api-keys')
  @ApiOperation({ summary: 'Create an API key (ADMIN). The response is the only time the full key is shown.' })
  createKey(@Req() req: Req, @Body() dto: CreateMerchantApiKeyDto) {
    assertAdmin(req.user);
    return this.merchants.generateApiKey(req.user.merchantId, {
      name: dto.name,
      sourceSystem: dto.sourceSystem as never,
    });
  }

  @Delete('api-keys/:id')
  @ApiOperation({ summary: 'Revoke an API key (ADMIN). Takes effect immediately.' })
  async revokeKey(@Req() req: Req, @Param('id', new ParseUUIDPipe()) id: string) {
    assertAdmin(req.user);
    const { id: revokedId, isActive } = await this.merchants.revokeApiKey(req.user.merchantId, id);
    return { id: revokedId, isActive };
  }

  @Get('webhooks')
  @ApiOperation({ summary: 'List active webhook endpoints' })
  listWebhooks(@Req() req: Req) {
    return this.webhooks.list(req.user.merchantId);
  }

  @Post('webhooks')
  @ApiOperation({ summary: 'Register a webhook endpoint (ADMIN). The signing secret is shown once.' })
  createWebhook(@Req() req: Req, @Body() dto: CreateMerchantWebhookDto) {
    assertAdmin(req.user);
    return this.webhooks.register(req.user.merchantId, dto.url, dto.events);
  }

  @Delete('webhooks/:id')
  @ApiOperation({ summary: 'Deactivate a webhook endpoint (ADMIN)' })
  deleteWebhook(@Req() req: Req, @Param('id', new ParseUUIDPipe()) id: string) {
    assertAdmin(req.user);
    return this.webhooks.deactivate(id, req.user.merchantId);
  }

  @Get('webhooks/:id/deliveries')
  @ApiOperation({ summary: 'Delivery log for an endpoint' })
  deliveries(
    @Req() req: Req,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Query('status', new ParseEnumPipe(WebhookDeliveryStatus, { optional: true })) status?: WebhookDeliveryStatus,
    @Query('page') page?: string,
  ) {
    return this.webhooks.listDeliveries(req.user.merchantId, id, { status, page: page ? Number(page) : undefined });
  }

  @Post('webhooks/:id/deliveries/:deliveryId/redeliver')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Redeliver an event (ADMIN)' })
  redeliver(
    @Req() req: Req,
    @Param('id', new ParseUUIDPipe()) id: string,
    @Param('deliveryId', new ParseUUIDPipe()) deliveryId: string,
  ) {
    assertAdmin(req.user);
    return this.webhooks.redeliver(req.user.merchantId, id, deliveryId);
  }
}

export function assertAdmin(user: MerchantAuthUser): void {
  if (user.role !== 'ADMIN') throw new ForbiddenException('Only merchant admins can do this');
}
