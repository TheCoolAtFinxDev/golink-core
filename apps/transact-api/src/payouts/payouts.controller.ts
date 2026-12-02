import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiPropertyOptional, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly } from '../auth/merchant-scope';
import { PermissionCodes } from '../auth/permissions.constants';
import { PayoutsService } from './payouts.service';

class TriggerPayoutRunDto {
  @ApiPropertyOptional({
    description: 'Set to true to preview what would be processed without executing any transfers. Returns the same summary as a real run.',
    example: false,
    default: false,
  })
  @IsOptional() @IsBoolean()
  dryRun?: boolean;
}

@ApiTags('Payouts (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@PlatformOnly()
@Controller('admin/payouts')
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @Get('summary')
  @RequirePermission(PermissionCodes.PAYMENTS_READ)
  @ApiOperation({
    summary: 'Pending payout summary',
    description: 'Returns the count and total amount of PENDING CREDIT split instructions awaiting the next payout run. Use before triggering a manual run to confirm there is work to do.',
  })
  @ApiResponse({
    status: 200,
    description: 'Payout summary by rail',
    schema: { example: { total: 12, totalAmountMinor: 485000, byRail: { MPESA: { count: 10, amountMinor: 400000 }, EFT: { count: 2, amountMinor: 85000 } } } },
  })
  summary() {
    return this.payoutsService.summary();
  }

  @Post('run')
  @RequirePermission(PermissionCodes.PAYMENTS_CREATE)
  @ApiOperation({
    summary: 'Trigger a payout run',
    description: `Executes all PENDING CREDIT split instructions — transfers collected split funds to each recipient merchant's registered settlement account via B2C (M-PESA), EFT, or other configured rails.

**Dry run:** Set \`dryRun: true\` to preview what would be processed without executing any transfers or changing any statuses.

**Automatic schedule:** A payout run executes automatically every day at 02:00 UTC. Trigger manually after configuring new settlement accounts or after a high-volume collection period.

**Settlement accounts:** Each recipient merchant must have a settlement account configured via \`PATCH /stored-payment-methods/:id/settlement-account\`.`,
  })
  @ApiResponse({
    status: 201,
    description: 'Payout run result',
    schema: { example: { processed: 12, succeeded: 11, failed: 1, dryRun: false, details: [{ splitId: 'uuid', status: 'SUCCEEDED', amountMinor: 40000 }] } },
  })
  run(@Body() dto: TriggerPayoutRunDto) {
    return this.payoutsService.run(dto.dryRun ?? false);
  }
}
