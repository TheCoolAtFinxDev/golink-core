import { Controller, Get, Header, Param, ParseUUIDPipe, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { MerchantAuthUser } from '../auth/auth.types';
import { MerchantJwtGuard } from '../merchant-auth/merchant-jwt.guard';
import { MerchantPaymentsQueryDto, MerchantSummaryQueryDto } from './dto/merchant-payments-query.dto';
import { MerchantPortalService } from './merchant-portal.service';

// Merchant self-service portal API. Scoped by the merchant on the session
// token (MerchantJwtGuard) — never by an id the caller supplies.
@ApiTags('Merchant Portal')
@ApiBearerAuth()
@UseGuards(MerchantJwtGuard)
@Controller('merchant-portal')
export class MerchantPortalController {
  constructor(private readonly portal: MerchantPortalService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Dashboard figures for a period (default last 30 days)' })
  summary(@Req() req: { user: MerchantAuthUser }, @Query() q: MerchantSummaryQueryDto) {
    return this.portal.summary(req.user.merchantId, q.from, q.to);
  }

  @Get('payments')
  @ApiOperation({ summary: "List the merchant's payments" })
  list(@Req() req: { user: MerchantAuthUser }, @Query() q: MerchantPaymentsQueryDto) {
    return this.portal.listPayments(req.user.merchantId, q);
  }

  @Get('payments/export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="payments.csv"')
  @ApiOperation({ summary: 'Export payments matching the filters as CSV (max 10,000 rows)' })
  export(@Req() req: { user: MerchantAuthUser }, @Query() q: MerchantPaymentsQueryDto) {
    return this.portal.exportPayments(req.user.merchantId, q);
  }

  @Get('payments/:id')
  @ApiOperation({ summary: 'A payment with its attempts and splits' })
  get(@Req() req: { user: MerchantAuthUser }, @Param('id', new ParseUUIDPipe()) id: string) {
    return this.portal.getPayment(req.user.merchantId, id);
  }
}
