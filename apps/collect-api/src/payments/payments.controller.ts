import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/organization-access';
import { PaymentsService } from './payments.service';

@ApiTags('payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  @ApiOperation({ summary: 'List payment projections' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('billId') billId?: string,
    @Query('status') status?: string,
    @Query('rail') rail?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.payments.findAll(req.user, {
      billId,
      status,
      rail,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a payment projection' })
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.payments.findOne(req.user, id);
  }
}
