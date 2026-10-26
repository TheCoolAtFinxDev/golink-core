import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ApiKeyGuard } from '../auth/api-key.guard';
import { CallingClient } from '../auth/vetx-client-context.decorator';
import type { VetxClientContext } from '../auth/api-key.guard';
import { UpsertVerificationTierDto } from './dto/upsert-verification-tier.dto';
import { VerificationTiersService } from './verification-tiers.service';

// Tiered KYC: each client defines its own tiers, then sets per-tier levels on
// its document requirements (see /document-requirements/:id/tier-levels).
@ApiTags('verification-tiers')
@ApiSecurity('api-key')
@UseGuards(ApiKeyGuard)
@Controller('verification-tiers')
export class VerificationTiersController {
  constructor(private readonly tiers: VerificationTiersService) {}

  @Post()
  @ApiOperation({
    summary: 'Create or update a verification tier (keyed by code)',
  })
  upsert(@CallingClient() client: VetxClientContext, @Body() dto: UpsertVerificationTierDto) {
    return this.tiers.upsert(client.clientId, dto);
  }

  @Get()
  @ApiOperation({
    summary: "List the calling client's tiers, lowest rank first",
  })
  list(@CallingClient() client: VetxClientContext) {
    return this.tiers.list(client.clientId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a tier no case uses yet' })
  remove(@CallingClient() client: VetxClientContext, @Param('id') id: string) {
    return this.tiers.remove(client.clientId, id);
  }
}
