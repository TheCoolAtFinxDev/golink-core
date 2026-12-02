import { Body, Controller, Get, Param, ParseEnumPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { KycDocumentType } from '@golink-suite/vetx-client';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PermissionCodes } from '../auth/permissions.constants';
import { MerchantParam } from '../auth/merchant-scope';
import { StartKybDto, SubmitKybDocumentDto } from './dto/start-kyb.dto';
import { KybService } from './kyb.service';

const DOCUMENT_TYPES = [
  'ID_OR_PASSPORT',
  'RESIDENT_WORK_PERMIT',
  'TRADERS_LICENSE',
  'TAX_CLEARANCE',
  'BANK_STATEMENTS',
  'PROOF_OF_TRADING_ADDRESS',
  'PROOF_OF_RESIDENTIAL_ADDRESS',
  'COMPANY_EXTRACT',
  'CERTIFICATE_OF_INCORPORATION',
  'BOARD_RESOLUTION',
  'TRUST_DEED',
  'TRUSTEE_RESOLUTION',
  'PARTNERSHIP_AGREEMENT',
  'SELFIE',
  'PROOF_OF_INCOME',
] as const satisfies readonly KycDocumentType[];
const DocumentTypeEnum = Object.fromEntries(DOCUMENT_TYPES.map((t) => [t, t]));

@ApiTags('Merchants (Admin)')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@MerchantParam('id')
@Controller('merchants/:id/kyb')
export class KybController {
  constructor(private readonly kyb: KybService) {}

  @Get()
  @RequirePermission(PermissionCodes.MERCHANTS_READ)
  @ApiOperation({ summary: "Merchant KYB status, with the VetX case's checklist and decision history" })
  get(@Param('id') id: string) {
    return this.kyb.get(id);
  }

  @Post()
  @RequirePermission(PermissionCodes.MERCHANTS_UPDATE)
  @ApiOperation({
    summary: 'Open a VetX KYB case for this merchant',
    description:
      'Allowed when KYB is NOT_STARTED or REJECTED (re-application opens a new case). ' +
      'The merchant cannot take live payments until VetX approves the case.',
  })
  start(@Param('id') id: string, @Body() dto: StartKybDto) {
    return this.kyb.start(id, dto);
  }

  @Post('documents/:documentType')
  @RequirePermission(PermissionCodes.MERCHANTS_UPDATE)
  @ApiOperation({ summary: "Submit a document against the merchant's KYB checklist" })
  submitDocument(
    @Param('id') id: string,
    @Param('documentType', new ParseEnumPipe(DocumentTypeEnum)) documentType: KycDocumentType,
    @Body() dto: SubmitKybDocumentDto,
  ) {
    return this.kyb.submitDocument(id, documentType, dto);
  }

  @Post('sync')
  @RequirePermission(PermissionCodes.MERCHANTS_UPDATE)
  @ApiOperation({ summary: 'Re-read the case from VetX and apply its status (recovers missed webhooks)' })
  sync(@Param('id') id: string) {
    return this.kyb.sync(id);
  }
}
