import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PermissionCodes } from '../auth/permissions.constants';
import { AuthUser } from '../auth/auth.types';
import { MerchantParam, PlatformOnly, isPlatformUser, merchantScope, redactSecrets } from '../auth/merchant-scope';
import { ApprovalsService } from '../approvals/approvals.service';
import { MerchantsService } from './merchants.service';
import { CreateMerchantDto, UpdateMerchantDto } from './dto/create-merchant.dto';
import { CreatePspConfigDto } from './dto/create-psp-config.dto';
import { CreateApiClientDto } from './dto/create-api-client.dto';

class SuspendMerchantDto {
  @IsOptional() @IsString() reason?: string;
}

@ApiTags('Merchants (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@MerchantParam('id')
@Controller('merchants')
export class MerchantsController {
  constructor(
    private readonly merchantsService: MerchantsService,
    private readonly approvals: ApprovalsService,
  ) {}

  @Post()
  @PlatformOnly()
  @RequirePermission(PermissionCodes.MERCHANTS_CREATE)
  @ApiOperation({ summary: 'Create a merchant' })
  create(@Body() dto: CreateMerchantDto) {
    return this.merchantsService.create(dto);
  }

  @Get()
  @RequirePermission(PermissionCodes.MERCHANTS_READ)
  @ApiOperation({ summary: 'List merchants' })
  findAll(@Req() req: { user: AuthUser }) {
    return this.merchantsService.findAll(merchantScope(req.user));
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.MERCHANTS_READ)
  @ApiOperation({ summary: 'Get a merchant' })
  async findOne(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    const merchant = await this.merchantsService.findOne(id);
    if (isPlatformUser(req.user)) return merchant;
    // Provider credentials are platform-held; merchant users see that a rail exists, never its secrets.
    return { ...merchant, pspConfigs: merchant.pspConfigs.map((c) => ({ ...c, config: redactSecrets(c.config) })) };
  }

  @Patch(':id')
  @RequirePermission(PermissionCodes.MERCHANTS_UPDATE)
  @ApiOperation({ summary: 'Update a merchant' })
  update(@Param('id') id: string, @Body() dto: UpdateMerchantDto, @Req() req: { user: AuthUser }) {
    // Status changes go through suspend/unsuspend (4-eyes), never a plain PATCH from a scoped user.
    if (dto.status !== undefined && !isPlatformUser(req.user)) {
      throw new ForbiddenException('Use suspend/unsuspend to change merchant status');
    }
    return this.merchantsService.update(id, dto);
  }

  @Post(':id/suspend')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.MERCHANTS_SUSPEND)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Suspend a merchant (may require 4-eyes approval)' })
  async suspend(
    @Param('id') id: string,
    @Body() dto: SuspendMerchantDto,
    @Req() req: { user: AuthUser },
  ) {
    if (req.user.permissionsRequiring4Eyes.includes(PermissionCodes.MERCHANTS_SUSPEND)) {
      const approval = await this.approvals.create(req.user, {
        action: 'merchants.suspend',
        resourceType: 'Merchant',
        resourceId: id,
        payload: { merchantId: id, reason: dto.reason },
        requesterNotes: dto.reason,
      });
      return { queued: true, approvalRequest: approval };
    }
    return this.merchantsService.suspend(id);
  }

  @Post(':id/unsuspend')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.MERCHANTS_SUSPEND)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate a suspended merchant (may require 4-eyes approval)' })
  async unsuspend(
    @Param('id') id: string,
    @Body() dto: SuspendMerchantDto,
    @Req() req: { user: AuthUser },
  ) {
    if (req.user.permissionsRequiring4Eyes.includes(PermissionCodes.MERCHANTS_SUSPEND)) {
      const approval = await this.approvals.create(req.user, {
        action: 'merchants.unsuspend',
        resourceType: 'Merchant',
        resourceId: id,
        payload: { merchantId: id, reason: dto.reason },
        requesterNotes: dto.reason,
      });
      return { queued: true, approvalRequest: approval };
    }
    return this.merchantsService.unsuspend(id);
  }

  @Post(':id/psp-configs')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.MERCHANTS_PSP_MANAGE)
  @ApiOperation({ summary: 'Add or update a PSP config (may require 4-eyes approval)' })
  async addPspConfig(
    @Param('id') id: string,
    @Body() dto: CreatePspConfigDto,
    @Req() req: { user: AuthUser },
  ) {
    if (req.user.permissionsRequiring4Eyes.includes(PermissionCodes.MERCHANTS_PSP_MANAGE)) {
      const approval = await this.approvals.create(req.user, {
        action: 'merchants.psp_config.manage',
        resourceType: 'MerchantPspConfig',
        resourceId: id,
        payload: { merchantId: id, dto: dto as unknown as Record<string, unknown> },
      });
      return { queued: true, approvalRequest: approval };
    }
    return this.merchantsService.addPspConfig(id, dto);
  }

  @Post(':id/api-clients')
  @RequirePermission(PermissionCodes.MERCHANTS_API_CLIENT_MANAGE)
  @ApiOperation({ summary: 'Generate API key (may require 4-eyes approval)' })
  async generateApiKey(
    @Param('id') id: string,
    @Body() dto: CreateApiClientDto,
    @Req() req: { user: AuthUser },
  ) {
    if (req.user.permissionsRequiring4Eyes.includes(PermissionCodes.MERCHANTS_API_CLIENT_MANAGE)) {
      const approval = await this.approvals.create(req.user, {
        action: 'merchants.api_client.manage',
        resourceType: 'ApiClient',
        resourceId: id,
        payload: { merchantId: id, dto: dto as unknown as Record<string, unknown> },
      });
      return { queued: true, approvalRequest: approval };
    }
    return this.merchantsService.generateApiKey(id, dto);
  }

  @Delete(':id/api-clients/:clientId')
  @RequirePermission(PermissionCodes.MERCHANTS_API_CLIENT_MANAGE)
  @ApiOperation({ summary: 'Revoke API client' })
  revokeApiKey(@Param('id') id: string, @Param('clientId') clientId: string) {
    return this.merchantsService.revokeApiKey(id, clientId);
  }
}
