import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { KybEntityType } from '../../generated/prisma';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { CallingClient } from '../auth/vetx-client-context.decorator';
import type { VetxClientContext } from '../auth/api-key.guard';
import { DocumentRequirementsService } from './document-requirements.service';
import { UpsertDocumentRequirementDto } from './dto/upsert-document-requirement.dto';

// Each VetxClient owns and configures its own checklist — there is no global
// default. A bank-acquisition partner and a plain merchant-KYC customer can
// require completely different documents for the same entity type.
@ApiTags('document-requirements')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('document-requirements')
export class DocumentRequirementsController {
  constructor(private readonly requirements: DocumentRequirementsService) {}

  @Post()
  @ApiOperation({ summary: 'Add or update a required document for a business entity type' })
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
}
