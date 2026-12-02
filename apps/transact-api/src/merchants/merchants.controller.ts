import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  OnModuleInit,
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
import { FourEyesActions } from '../approvals/four-eyes';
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
export class MerchantsController implements OnModuleInit {
  constructor(
    private readonly merchantsService: MerchantsService,
    private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit() {
    this.approvals.registerExecutor(FourEyesActions.MERCHANT_SUSPEND, (p) => this.merchantsService.suspend(p['merchantId'] as string));
    this.approvals.registerExecutor(FourEyesActions.MERCHANT_UNSUSPEND, (p) => this.merchantsService.unsuspend(p['merchantId'] as string));
    this.approvals.registerExecutor(FourEyesActions.PSP_CONFIG, (p) =>
      this.merchantsService.addPspConfig(p['merchantId'] as string, p['dto'] as unknown as CreatePspConfigDto),
    );
  }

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
  @ApiOperation({ summary: 'Suspend a merchant — always needs a second approver' })
  suspend(@Param('id') id: string, @Body() dto: SuspendMerchantDto, @Req() req: { user: AuthUser }) {
    return this.approvals.gate(req.user, {
      action: FourEyesActions.MERCHANT_SUSPEND,
      resourceType: 'Merchant',
      resourceId: id,
      payload: { merchantId: id, reason: dto.reason },
      requesterNotes: dto.reason,
    });
  }

  @Post(':id/unsuspend')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.MERCHANTS_SUSPEND)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reactivate a suspended merchant — always needs a second approver' })
  unsuspend(@Param('id') id: string, @Body() dto: SuspendMerchantDto, @Req() req: { user: AuthUser }) {
    return this.approvals.gate(req.user, {
      action: FourEyesActions.MERCHANT_UNSUSPEND,
      resourceType: 'Merchant',
      resourceId: id,
      payload: { merchantId: id, reason: dto.reason },
      requesterNotes: dto.reason,
    });
  }

  @Post(':id/psp-configs')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.MERCHANTS_PSP_MANAGE)
  @ApiOperation({ summary: 'Add or update a PSP (rail) config — always needs a second approver' })
  async addPspConfig(@Param('id') id: string, @Body() dto: CreatePspConfigDto, @Req() req: { user: AuthUser }) {
    await this.merchantsService.findOne(id); // 404 now, not at approval time
    return this.approvals.gate(req.user, {
      action: FourEyesActions.PSP_CONFIG,
      resourceType: 'MerchantPspConfig',
      resourceId: id,
      payload: { merchantId: id, dto: dto as unknown as Record<string, unknown> },
      requesterNotes: `${dto.rail} rail settings`,
    });
  }

  @Post(':id/api-clients')
  @RequirePermission(PermissionCodes.MERCHANTS_API_CLIENT_MANAGE)
  @ApiOperation({
    summary: 'Generate an API key',
    description: 'Single-person by design: the raw key is shown once to whoever generates it, so routing it through an approver would expose it. Keys are merchant-scoped and revocable.',
  })
  generateApiKey(@Param('id') id: string, @Body() dto: CreateApiClientDto) {
    return this.merchantsService.generateApiKey(id, dto);
  }

  @Delete(':id/api-clients/:clientId')
  @RequirePermission(PermissionCodes.MERCHANTS_API_CLIENT_MANAGE)
  @ApiOperation({ summary: 'Revoke API client' })
  revokeApiKey(@Param('id') id: string, @Param('clientId') clientId: string) {
    return this.merchantsService.revokeApiKey(id, clientId);
  }
}
