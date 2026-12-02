import { Controller, Get, HttpCode, HttpStatus, Param, ParseEnumPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { WebhookDeliveryStatus } from '../../generated/prisma';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PermissionCodes } from '../auth/permissions.constants';
import { WebhooksService } from './webhooks.service';
import { AuthUser } from '../auth/auth.types';
import { PlatformOnly, merchantScope } from '../auth/merchant-scope';

// Support view across merchants, for chasing "we never got the webhook".
@ApiTags('Webhooks (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@Controller('admin/webhook-deliveries')
export class AdminWebhooksController {
  constructor(private readonly webhooks: WebhooksService) {}

  @Get()
  @RequirePermission(PermissionCodes.PAYMENTS_READ)
  @ApiOperation({ summary: 'List merchant webhook deliveries' })
  @ApiQuery({ name: 'merchantId', required: false })
  @ApiQuery({ name: 'status', required: false, enum: WebhookDeliveryStatus })
  list(
    @Req() req: { user: AuthUser },
    @Query('merchantId') merchantId?: string,
    @Query('status', new ParseEnumPipe(WebhookDeliveryStatus, { optional: true })) status?: WebhookDeliveryStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.webhooks.listEventsForSupport({
      merchantId: merchantScope(req.user, merchantId),
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Post(':deliveryId/redeliver')
  @PlatformOnly()
  @HttpCode(HttpStatus.OK)
  @RequirePermission(PermissionCodes.PAYMENTS_RECONCILE)
  @ApiOperation({ summary: 'Redeliver a merchant webhook event' })
  redeliver(@Param('deliveryId') deliveryId: string) {
    return this.webhooks.redeliverForSupport(deliveryId);
  }
}
