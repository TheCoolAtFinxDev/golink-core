import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { BillersService, DiscoverBillDto, UpsertBillSourceConfigDto, UpsertRailConfigDto } from './billers.service';
import { BillDiscoveryService } from './bill-discovery.service';

// JWT-guarded like every other collect-api route today. A customer-facing (Golink Connect)
// auth strategy for the discover endpoint is on hold — see UpsertBillSourceConfigDto callers.
@ApiTags('billers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('billers')
export class BillersController {
  constructor(
    private readonly billers: BillersService,
    private readonly discovery: BillDiscoveryService,
  ) {}

  @Post(':billerId/bill-source-config')
  @ApiOperation({ summary: "Configure how a Biller's bills are sourced into Collect" })
  upsertSourceConfig(@Param('billerId') billerId: string, @Body() dto: UpsertBillSourceConfigDto) {
    return this.billers.upsertSourceConfig(billerId, dto);
  }

  @Post(':billerId/rail-configs')
  @ApiOperation({ summary: 'Configure a collection rail supported by a Biller, synced to Transact' })
  upsertRailConfig(@Param('billerId') billerId: string, @Body() dto: UpsertRailConfigDto) {
    return this.billers.upsertRailConfig(billerId, dto);
  }

  @Post(':billerId/bills/discover')
  @ApiOperation({ summary: "Fetch the freshest bill from the Biller's configured source" })
  discover(@Param('billerId') billerId: string, @Body() dto: DiscoverBillDto) {
    return this.discovery.discoverBill(billerId, dto);
  }
}
