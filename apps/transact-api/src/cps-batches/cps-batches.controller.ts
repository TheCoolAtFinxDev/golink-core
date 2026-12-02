import { Body, Controller, Get, Header, HttpCode, HttpStatus, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DiscardCpsBatchDto, GenerateCpsBatchDto } from './dto/generate-cps-batch.dto';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PermissionCodes } from '../auth/permissions.constants';
import { CpsBatchesService } from './cps-batches.service';
import { AuthUser } from '../auth/auth.types';
import { PlatformOnly, assertMerchantAccess, merchantScope } from '../auth/merchant-scope';

@ApiTags('CPS Batches (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@Controller('admin/cps-batches')
export class CpsBatchesController {
  constructor(private readonly service: CpsBatchesService) {}

  @Get()
  @RequirePermission(PermissionCodes.CPS_BATCHES_READ)
  @ApiOperation({ summary: 'List CPS batches' })
  findAll(@Req() req: { user: AuthUser }, @Query('merchantId') merchantId?: string) {
    return this.service.findAll(merchantScope(req.user, merchantId));
  }

  @Get('quarantine')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.CPS_BATCHES_READ)
  @ApiOperation({ summary: 'List inbound response files quarantined for review (uncorrelated/malformed records, unbalanced trailers)' })
  findQuarantined() {
    return this.service.findQuarantined();
  }

  @Get('queue')
  @RequirePermission(PermissionCodes.CPS_BATCHES_READ)
  @ApiOperation({ summary: 'List queued EFT (CPS) items waiting to be put into a file' })
  queue(@Req() req: { user: AuthUser }, @Query('merchantId') merchantId?: string) {
    return this.service.listQueue(merchantScope(req.user, merchantId));
  }

  @Post('generate')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.CPS_BATCHES_MANAGE)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Generate now — build one CPS file from the merchant\'s queued items and (optionally) upload it to SPEG',
    description: 'Takes every QUEUED item for the merchant scheduled on or before actionDate (default today). Upload is only allowed when actionDate is today — Nedbank rejects any other action date.',
  })
  generate(@Body() dto: GenerateCpsBatchDto, @Req() req: { user?: { email?: string; sub?: string } }) {
    return this.service.generate({ ...dto, triggeredBy: req.user?.email ?? req.user?.sub ?? 'admin' });
  }

  @Post(':id/submit')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.CPS_BATCHES_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Upload an already-generated (FILE_GENERATED) batch to SPEG — e.g. after a failed upload' })
  submit(@Param('id') id: string) {
    return this.service.submit(id);
  }

  @Post(':id/discard')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.CPS_BATCHES_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Discard a batch that was never uploaded and put its items back in the queue (e.g. to regenerate for a new date)' })
  discard(@Param('id') id: string, @Body() dto: DiscardCpsBatchDto) {
    return this.service.discard(id, dto?.reason);
  }

  @Get(':id/file')
  @RequirePermission(PermissionCodes.CPS_BATCHES_READ)
  @Header('Content-Type', 'application/octet-stream')
  @ApiOperation({ summary: 'Download the exact CPS input file generated for a batch' })
  async downloadFile(@Param('id') id: string, @Req() req: { user: AuthUser }, @Res() res: Response) {
    assertMerchantAccess(req.user, (await this.service.findOne(id)).merchantId);
    const file = await this.service.getFile(id);
    res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);
    res.send(Buffer.from(file.content, 'utf8'));
  }

  @Get('transactions/:transactionId')
  @RequirePermission(PermissionCodes.CPS_BATCHES_READ)
  @ApiOperation({ summary: 'Get a CPS transaction with its status history and reconciliation data' })
  async findTransaction(@Param('transactionId') transactionId: string, @Req() req: { user: AuthUser }) {
    const transaction = await this.service.findTransaction(transactionId);
    assertMerchantAccess(req.user, transaction.merchantId ?? transaction.batch?.merchantId);
    return transaction;
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.CPS_BATCHES_READ)
  @ApiOperation({ summary: 'Get a CPS batch with its transactions and file logs' })
  async findOne(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    const batch = await this.service.findOne(id);
    assertMerchantAccess(req.user, batch.merchantId);
    return batch;
  }

  @Post('files/:fileLogId/reprocess')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.CPS_BATCHES_MANAGE)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Reprocess a previously received inbound response file from its local archive (idempotent — transactions whose outcome has not changed will not re-fire events/webhooks)' })
  reprocessFile(@Param('fileLogId') fileLogId: string) {
    return this.service.reprocessFile(fileLogId);
  }
}
