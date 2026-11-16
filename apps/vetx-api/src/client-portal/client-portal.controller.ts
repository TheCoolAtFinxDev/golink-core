import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Param,
  ParseEnumPipe,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { KybEntityType, KycCaseStatus, KycDocumentType, VetxUserRole } from '../../generated/prisma';
import { ClientJwtGuard } from '../client-auth/client-jwt.guard';
import { ClientAuthUser } from '../client-auth/client-auth.types';
import { KycCasesService } from '../kyc-cases/kyc-cases.service';
import { SubmitDocumentDto } from '../kyc-cases/dto/submit-document.dto';
import { DecideKycCaseDto } from '../kyc-cases/dto/decide-kyc-case.dto';
import { ReviewDocumentDto } from '../kyc-cases/dto/review-document.dto';
import { clientUserScope } from '../kyc-cases/case-scope';
import { VerificationTiersService } from '../verification-tiers/verification-tiers.service';
import { DocumentRequirementsService } from '../document-requirements/document-requirements.service';
import { Audit } from '../audit/audit';

// Human-dashboard counterpart to the machine-facing /kyc-cases and
// /document-requirements controllers — same underlying services, scoped by
// the caller's client-portal session (ClientJwtGuard) instead of an API key.
@ApiTags('client-portal')
@ApiBearerAuth()
@UseGuards(ClientJwtGuard)
@Controller('client-portal')
export class ClientPortalController {
  constructor(
    private readonly kycCases: KycCasesService,
    private readonly documentRequirements: DocumentRequirementsService,
    private readonly tiers: VerificationTiersService,
  ) {}

  @Get('kyc-cases')
  @Audit('kyc_case.list', 'kyc_case')
  @ApiOperation({ summary: "List the calling client's KYC cases" })
  findAllCases(
    @Req() req: { user: ClientAuthUser },
    @Query('externalRef') externalRef?: string,
    @Query('status', new ParseEnumPipe(KycCaseStatus, { optional: true })) status?: KycCaseStatus,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.kycCases.findAll(req.user.clientId, {
      externalRef,
      status,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get('kyc-cases/:id')
  @Audit('kyc_case.read', 'kyc_case')
  @ApiOperation({ summary: 'Get a KYC case, including its document checklist' })
  findOneCase(@Req() req: { user: ClientAuthUser }, @Param('id') id: string) {
    return this.kycCases.findOne(clientUserScope(req.user.clientId, req.user.id), id);
  }

  @Get('document-requirements')
  @ApiOperation({
    summary: "List the calling client's document checklist configuration",
  })
  listRequirements(@Req() req: { user: ClientAuthUser }, @Query('entityType') entityType?: KybEntityType) {
    return this.documentRequirements.list(req.user.clientId, entityType);
  }

  @Post('kyc-cases/:id/documents/:documentType')
  @Audit('kyc_case.document_submit', 'kyc_case')
  @ApiOperation({
    summary: 'Submit a document against a required checklist item',
  })
  submitDocument(
    @Req() req: { user: ClientAuthUser },
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(KycDocumentType))
    documentType: KycDocumentType,
    @Body() dto: SubmitDocumentDto,
  ) {
    return this.kycCases.submitDocument(clientUserScope(req.user.clientId, req.user.id), id, documentType, dto);
  }

  @Get('verification-tiers')
  @ApiOperation({ summary: "List the calling client's verification tiers" })
  listTiers(@Req() req: { user: ClientAuthUser }) {
    return this.tiers.list(req.user.clientId);
  }

  // Reviewing and deciding are ADMIN-only; VIEWERs can submit and read.
  @Post('kyc-cases/:id/documents/:documentType/review')
  @Audit('kyc_case.document_review', 'kyc_case')
  @ApiOperation({
    summary: 'Verify or reject a submitted document (ADMIN role)',
  })
  reviewDocument(
    @Req() req: { user: ClientAuthUser },
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(KycDocumentType))
    documentType: KycDocumentType,
    @Body() dto: ReviewDocumentDto,
  ) {
    assertAdmin(req.user);
    return this.kycCases.reviewDocument(clientUserScope(req.user.clientId, req.user.id), id, documentType, dto);
  }

  @Post('kyc-cases/:id/decision')
  @Audit('kyc_case.decide', 'kyc_case')
  @ApiOperation({
    summary: 'Record a decision on one of your cases (ADMIN role)',
  })
  decide(@Req() req: { user: ClientAuthUser }, @Param('id') id: string, @Body() dto: DecideKycCaseDto) {
    assertAdmin(req.user);
    return this.kycCases.decide(clientUserScope(req.user.clientId, req.user.id), id, dto);
  }
}

function assertAdmin(user: ClientAuthUser) {
  if (user.role !== VetxUserRole.ADMIN) throw new ForbiddenException('Only client ADMIN users can do this');
}
