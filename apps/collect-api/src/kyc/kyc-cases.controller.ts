import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { KycCaseStatus } from '@golink-suite/vetx-client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/organization-access';
import { KycCasesService } from './kyc-cases.service';

// Read-only view onto Golink VetX cases opened for Collect's customers.
// Opening a new case (e.g. as part of onboarding) happens where the
// verification is triggered, via vetx-client directly — this controller
// exists for staff-facing visibility only.
@ApiTags('kyc-cases')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('kyc-cases')
export class KycCasesController {
  constructor(private readonly kycCases: KycCasesService) {}

  @Get()
  @ApiOperation({ summary: 'List KYC cases opened for Collect customers/organizations, via Golink VetX' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('externalRef') externalRef?: string,
    @Query('status') status?: KycCaseStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.kycCases.findAll(req.user, {
      externalRef,
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a KYC case from Golink VetX' })
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.kycCases.findOne(req.user, id);
  }
}
