import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/organization-access';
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

  @Get()
  @ApiOperation({ summary: 'List billers' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('organizationId') organizationId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.billers.findAll(req.user, {
      organizationId,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':billerId')
  @ApiOperation({ summary: 'Get a biller' })
  findOne(@Req() req: AuthenticatedRequest, @Param('billerId') billerId: string) {
    return this.billers.findOne(req.user, billerId);
  }

  @Post(':billerId/bill-source-config')
  @ApiOperation({ summary: "Configure how a Biller's bills are sourced into Collect" })
  upsertSourceConfig(@Req() req: AuthenticatedRequest, @Param('billerId') billerId: string, @Body() dto: UpsertBillSourceConfigDto) {
    return this.billers.upsertSourceConfig(req.user, billerId, dto);
  }

  @Post(':billerId/rail-configs')
  @ApiOperation({ summary: 'Configure a collection rail supported by a Biller, synced to Transact' })
  upsertRailConfig(@Req() req: AuthenticatedRequest, @Param('billerId') billerId: string, @Body() dto: UpsertRailConfigDto) {
    return this.billers.upsertRailConfig(req.user, billerId, dto);
  }

  @Post(':billerId/bills/discover')
  @ApiOperation({ summary: "Fetch the freshest bill from the Biller's configured source" })
  discover(@Req() req: AuthenticatedRequest, @Param('billerId') billerId: string, @Body() dto: DiscoverBillDto) {
    return this.discovery.discoverBill(req.user, billerId, dto);
  }
}
