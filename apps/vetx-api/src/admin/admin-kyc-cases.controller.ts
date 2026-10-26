import { Body, Controller, Get, Param, ParseEnumPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { KycCaseStatus, KycDocumentType } from '../../generated/prisma';
import { StaffJwtGuard } from '../staff-auth/staff-jwt.guard';
import { ReviewDocumentDto } from '../kyc-cases/dto/review-document.dto';
import { ChangeTierDto, DecideKycCaseDto } from '../kyc-cases/dto/decide-kyc-case.dto';
import { staffScope } from '../kyc-cases/case-scope';
import { KycCasesService } from '../kyc-cases/kyc-cases.service';
import type { StaffAuthUser } from '../staff-auth/staff-auth.types';
import { AdminKycCasesService } from './admin-kyc-cases.service';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(StaffJwtGuard)
@Controller('admin/kyc-cases')
export class AdminKycCasesController {
  constructor(
    private readonly adminCases: AdminKycCasesService,
    private readonly kycCases: KycCasesService,
  ) {}

  @Get()
  @ApiOperation({
    summary: 'List KYC cases across all clients (support/oversight)',
  })
  findAll(
    @Query('clientId') clientId?: string,
    @Query('status') status?: KycCaseStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.adminCases.findAll({
      clientId,
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get any KYC case regardless of owning client' })
  findOne(@Req() req: { user: StaffAuthUser }, @Param('id') id: string) {
    return this.kycCases.findOne(staffScope(req.user.id), id);
  }

  @Patch(':id/documents/:documentType')
  @ApiOperation({
    summary: 'Verify or reject a submitted document (staff review)',
  })
  reviewDocument(
    @Req() req: { user: StaffAuthUser },
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(KycDocumentType))
    documentType: KycDocumentType,
    @Body() dto: ReviewDocumentDto,
  ) {
    return this.kycCases.reviewDocument(staffScope(req.user.id), id, documentType, dto);
  }

  @Patch(':id/tier')
  @ApiOperation({
    summary: "Move an open case to another of its client's tiers",
  })
  changeTier(@Req() req: { user: StaffAuthUser }, @Param('id') id: string, @Body() dto: ChangeTierDto) {
    return this.kycCases.changeTier(staffScope(req.user.id), id, dto.tierCode);
  }

  @Post(':id/decision')
  @ApiOperation({ summary: 'Record a decision on any case (staff review)' })
  decide(@Req() req: { user: StaffAuthUser }, @Param('id') id: string, @Body() dto: DecideKycCaseDto) {
    return this.kycCases.decide(staffScope(req.user.id), id, dto);
  }
}
