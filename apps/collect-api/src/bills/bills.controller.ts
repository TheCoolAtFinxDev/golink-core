import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import { BillStatus } from '../../generated/prisma';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/organization-access';
import { BillsService, CreateBillDto, CreateBillPaymentDto } from './bills.service';
import { ApiProperty } from '@nestjs/swagger';

class UpdateBillStatusDto {
  @ApiProperty({ enum: BillStatus }) @IsEnum(BillStatus) status!: BillStatus;
}

@ApiTags('bills')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bills')
export class BillsController {
  constructor(private readonly bills: BillsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a bill' })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateBillDto) {
    return this.bills.create(req.user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List bills' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('organizationId') organizationId?: string,
    @Query('billerId') billerId?: string,
    @Query('status') status?: BillStatus,
    @Query('customerId') customerId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.bills.findAll(req.user, {
      organizationId,
      billerId,
      status,
      customerId,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get('by-external/:externalBillId')
  @ApiOperation({ summary: 'Get bill by external ID' })
  findByExternalId(@Req() req: AuthenticatedRequest, @Param('externalBillId') externalBillId: string) {
    return this.bills.findByExternalId(req.user, externalBillId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a bill' })
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.bills.findOne(req.user, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update bill status' })
  updateStatus(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateBillStatusDto) {
    return this.bills.updateStatus(req.user, id, dto.status);
  }

  @Post(':id/payments')
  @ApiOperation({ summary: 'Initiate a payment for a bill via Golink Transact' })
  createPayment(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: CreateBillPaymentDto) {
    return this.bills.initiatePayment(req.user, id, dto);
  }
}
