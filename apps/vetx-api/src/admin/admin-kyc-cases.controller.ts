import { Body, Controller, Get, Param, ParseEnumPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { KycCaseStatus, KycDocumentType } from '../../generated/prisma';
import { StaffJwtGuard } from '../staff-auth/staff-jwt.guard';
import { ReviewDocumentDto } from '../kyc-cases/dto/review-document.dto';
import { AdminKycCasesService } from './admin-kyc-cases.service';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(StaffJwtGuard)
@Controller('admin/kyc-cases')
export class AdminKycCasesController {
  constructor(private readonly kycCases: AdminKycCasesService) {}

  @Get()
  @ApiOperation({ summary: 'List KYC cases across all clients (support/oversight)' })
  findAll(
    @Query('clientId') clientId?: string,
    @Query('status') status?: KycCaseStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.kycCases.findAll({
      clientId,
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get any KYC case regardless of owning client' })
  findOne(@Param('id') id: string) {
    return this.kycCases.findOne(id);
  }

  @Patch(':id/documents/:documentType')
  @ApiOperation({ summary: 'Verify or reject a submitted document (staff review)' })
  reviewDocument(
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(KycDocumentType)) documentType: KycDocumentType,
    @Body() dto: ReviewDocumentDto,
  ) {
    return this.kycCases.reviewDocument(id, documentType, dto);
  }
}
