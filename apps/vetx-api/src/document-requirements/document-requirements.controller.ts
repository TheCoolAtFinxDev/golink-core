import { Body, Controller, Delete, Get, Param, ParseEnumPipe, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { KybEntityType } from '../../generated/prisma';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { CallingClient } from '../auth/vetx-client-context.decorator';
import type { VetxClientContext } from '../auth/api-key.guard';
import { DocumentRequirementsService } from './document-requirements.service';
import { VerificationTiersService } from '../verification-tiers/verification-tiers.service';
import { SetTierLevelDto, UpsertDocumentRequirementDto } from './dto/upsert-document-requirement.dto';

// Each VetxClient owns and configures its own checklist — there is no global
// default. A bank-acquisition partner and a plain merchant-KYC customer can
// require completely different documents for the same entity type.
@ApiTags('document-requirements')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('document-requirements')
export class DocumentRequirementsController {
  constructor(
    private readonly requirements: DocumentRequirementsService,
    private readonly tiers: VerificationTiersService,
  ) {}

  @Post()
  @ApiOperation({
    summary: 'Add or update a required document for a business entity type',
  })
  upsert(@CallingClient() client: VetxClientContext, @Body() dto: UpsertDocumentRequirementDto) {
    return this.requirements.upsert(client.clientId, dto);
  }

  @Get()
  @ApiOperation({ summary: "List the calling client's document checklist" })
  list(@CallingClient() client: VetxClientContext, @Query('entityType') entityType?: KybEntityType) {
    return this.requirements.list(client.clientId, entityType);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a required document from the checklist' })
  remove(@CallingClient() client: VetxClientContext, @Param('id') id: string) {
    return this.requirements.remove(client.clientId, id);
  }

  @Get('checklist')
  @ApiOperation({
    summary: 'Preview the effective checklist a new case would get for an entity type and tier',
  })
  @ApiQuery({ name: 'tierCode', required: false })
  async checklist(
    @CallingClient() client: VetxClientContext,
    @Query('entityType', new ParseEnumPipe(KybEntityType))
    entityType: KybEntityType,
    @Query('tierCode') tierCode?: string,
  ) {
    const tier = tierCode ? await this.tiers.findByCode(client.clientId, tierCode) : null;
    return this.requirements.checklist(client.clientId, entityType, tier?.id ?? null);
  }

  @Put(':id/tier-levels/:tierId')
  @ApiOperation({ summary: "Override a requirement's level for one tier" })
  setTierLevel(
    @CallingClient() client: VetxClientContext,
    @Param('id') id: string,
    @Param('tierId') tierId: string,
    @Body() dto: SetTierLevelDto,
  ) {
    return this.requirements.setTierLevel(client.clientId, id, tierId, dto);
  }

  @Delete(':id/tier-levels/:tierId')
  @ApiOperation({
    summary: 'Remove a tier override (the default level applies again)',
  })
  clearTierLevel(@CallingClient() client: VetxClientContext, @Param('id') id: string, @Param('tierId') tierId: string) {
    return this.requirements.clearTierLevel(client.clientId, id, tierId);
  }
}
