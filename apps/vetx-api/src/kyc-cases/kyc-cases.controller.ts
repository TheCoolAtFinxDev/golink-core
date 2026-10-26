import { Body, Controller, Get, Param, ParseEnumPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { KycCaseStatus, KycDocumentType } from '../../generated/prisma';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { CallingClient } from '../auth/vetx-client-context.decorator';
import type { VetxClientContext } from '../auth/api-key.guard';
import { apiClientScope } from './case-scope';
import { CreateKycCaseDto } from './dto/create-kyc-case.dto';
import { ChangeTierDto, DecideKycCaseDto } from './dto/decide-kyc-case.dto';
import { ReviewDocumentDto } from './dto/review-document.dto';
import { SubmitDocumentDto } from './dto/submit-document.dto';
import { KycCasesService } from './kyc-cases.service';

@ApiTags('kyc-cases')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('kyc-cases')
export class KycCasesController {
  constructor(private readonly kycCases: KycCasesService) {}

  @Post()
  @ApiOperation({ summary: 'Open a new KYC/KYB verification case' })
  create(@CallingClient() client: VetxClientContext, @Body() dto: CreateKycCaseDto) {
    return this.kycCases.create(client.clientId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List KYC cases opened by the calling client' })
  findAll(
    @CallingClient() client: VetxClientContext,
    @Query('externalRef') externalRef?: string,
    @Query('status') status?: KycCaseStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.kycCases.findAll(client.clientId, {
      externalRef,
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get a KYC case, including its document checklist and decision history',
  })
  findOne(@CallingClient() client: VetxClientContext, @Param('id') id: string) {
    return this.kycCases.findOne(apiClientScope(client.clientId), id);
  }

  @Post(':id/documents/:documentType')
  @ApiOperation({
    summary: 'Submit a document against a required checklist item',
  })
  submitDocument(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(KycDocumentType))
    documentType: KycDocumentType,
    @Body() dto: SubmitDocumentDto,
  ) {
    return this.kycCases.submitDocument(apiClientScope(client.clientId), id, documentType, dto);
  }

  @Patch(':id/documents/:documentType')
  @ApiOperation({ summary: 'Verify or reject a submitted document' })
  reviewDocument(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(KycDocumentType))
    documentType: KycDocumentType,
    @Body() dto: ReviewDocumentDto,
  ) {
    return this.kycCases.reviewDocument(apiClientScope(client.clientId), id, documentType, dto);
  }

  @Patch(':id/tier')
  @ApiOperation({
    summary: 'Move an open case to another tier and rebuild its checklist for that tier',
  })
  changeTier(@CallingClient() client: VetxClientContext, @Param('id') id: string, @Body() dto: ChangeTierDto) {
    return this.kycCases.changeTier(apiClientScope(client.clientId), id, dto.tierCode);
  }

  @Post(':id/decision')
  @ApiOperation({
    summary: 'Record a decision (APPROVE / REJECT / MANUAL_REVIEW)',
    description:
      'APPROVE returns 409 with the list of MANDATORY_BLOCKING documents that are not yet VERIFIED. ' +
      'Unverified MANDATORY_NON_BLOCKING documents are allowed and recorded as `outstanding`. ' +
      'APPROVED/REJECTED cases are final.',
  })
  decide(@CallingClient() client: VetxClientContext, @Param('id') id: string, @Body() dto: DecideKycCaseDto) {
    return this.kycCases.decide(apiClientScope(client.clientId), id, dto);
  }
}
