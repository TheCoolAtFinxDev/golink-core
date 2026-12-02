import { Controller, Get, HttpStatus, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly } from '../auth/merchant-scope';
import { PermissionCodes } from '../auth/permissions.constants';
import { OpsSummaryService } from './ops-summary.service';
import { ReadinessService } from './readiness.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly readiness: ReadinessService) {}

  @Get('live')
  @ApiOperation({ summary: 'Liveness: the process is up and serving HTTP' })
  live() {
    return { status: 'ok' };
  }

  @Get('ready')
  @ApiOperation({
    summary: 'Readiness: dependency status',
    description:
      '503 only when a required dependency (the database) is down; Redis and CPS SFTP problems report "degraded".',
  })
  async ready(@Res({ passthrough: true }) res: Response) {
    const result = await this.readiness.check();
    if (result.status === 'unavailable') res.status(HttpStatus.SERVICE_UNAVAILABLE);
    return result;
  }
}

@ApiTags('Ops (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@PlatformOnly()
@Controller('admin/ops')
export class OpsController {
  constructor(
    private readonly summaryService: OpsSummaryService,
    private readonly readiness: ReadinessService,
  ) {}

  @Get('summary')
  @RequirePermission(PermissionCodes.PAYMENTS_READ)
  @ApiOperation({
    summary: 'Operational backlog: unresolved payments, event outbox, dead letters, webhooks, CPS files',
  })
  async summary() {
    const [summary, readiness] = await Promise.all([this.summaryService.summary(), this.readiness.check()]);
    return { ...summary, readiness };
  }
}
