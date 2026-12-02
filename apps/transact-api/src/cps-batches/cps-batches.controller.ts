import { Body, Controller, Get, Header, HttpCode, HttpStatus, OnModuleInit, Param, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DiscardCpsBatchDto, GenerateCpsBatchDto } from './dto/generate-cps-batch.dto';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PermissionCodes } from '../auth/permissions.constants';
import { CpsBatchesService } from './cps-batches.service';
import { ApprovalsService } from '../approvals/approvals.service';
import { FourEyesActions } from '../approvals/four-eyes';
import { AuthUser } from '../auth/auth.types';
import { PlatformOnly, assertMerchantAccess, merchantScope } from '../auth/merchant-scope';

@ApiTags('CPS Batches (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@Controller('admin/cps-batches')
export class CpsBatchesController implements OnModuleInit {
  constructor(
    private readonly service: CpsBatchesService,
    private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit() {
    const generate = (p: Record<string, unknown>, ctx: { requesterId: string; approverId?: string }) =>
      this.service.generate({
        merchantId: p['merchantId'] as string,
        actionDate: p['actionDate'] as string | undefined,
        upload: p['upload'] as boolean | undefined,
        allowDuplicates: p['allowDuplicates'] === true,
        triggeredBy: `requester=${ctx.requesterId} approver=${ctx.approverId ?? '-'}`,
      });
    this.approvals.registerExecutor(FourEyesActions.CPS_GENERATE, generate);
    this.approvals.registerExecutor(FourEyesActions.CPS_GENERATE_ALLOW_DUPLICATES, generate);
    this.approvals.registerExecutor(FourEyesActions.CPS_SUBMIT, (p) => this.service.submit(p['batchId'] as string));
  }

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
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({
    summary: 'Generate now — queued for a second approver, then builds the CPS file and (optionally) uploads it to SPEG',
    description:
      'Always needs a second approver; allowDuplicates is its own action so the approver sees the override. ' +
      'On approval it takes every QUEUED item for the merchant scheduled on or before actionDate (default: the day it is approved). ' +
      'Upload is only allowed when actionDate is today — Nedbank rejects any other action date.',
  })
  generate(@Body() dto: GenerateCpsBatchDto, @Req() req: { user: AuthUser }) {
    return this.approvals.gate(req.user, {
      action: dto.allowDuplicates ? FourEyesActions.CPS_GENERATE_ALLOW_DUPLICATES : FourEyesActions.CPS_GENERATE,
      resourceType: 'CpsBatch',
      resourceId: dto.merchantId,
      payload: { ...dto },
      requesterNotes: dto.allowDuplicates ? 'Override: release items flagged as duplicates' : undefined,
    });
  }

  @Post(':id/submit')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.CPS_BATCHES_MANAGE)
  @HttpCode(HttpStatus.ACCEPTED)
  @ApiOperation({ summary: 'Upload an already-generated (FILE_GENERATED) batch to SPEG — needs a second approver' })
  async submit(@Param('id') id: string, @Req() req: { user: AuthUser }) {
    const batch = await this.service.findOne(id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.CPS_SUBMIT,
      resourceType: 'CpsBatch',
      resourceId: id,
      payload: { batchId: id, fileName: batch.fileName, merchantId: batch.merchantId, totalAmount: batch.totalAmount?.toString() },
    });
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
