import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SuiteService } from '../../generated/prisma';
import { CurrentUser } from '../auth/current-user.decorator';
import type { IdentityActor } from '../auth/identity-access';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EntitlementsService, GrantEntitlementDto } from './entitlements.service';

@ApiTags('entitlements')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations/:id/entitlements')
export class EntitlementsController {
  constructor(private readonly entitlements: EntitlementsService) {}

  @Get()
  @ApiOperation({ summary: 'List entitlements of an organization (optionally filtered by service or membership)' })
  list(
    @CurrentUser() actor: IdentityActor,
    @Param('id') id: string,
    @Query('service') service?: SuiteService,
    @Query('membershipId') membershipId?: string,
  ) {
    return this.entitlements.list(actor, id, { service, membershipId });
  }

  @Post()
  @ApiOperation({ summary: 'Grant (or re-activate) an entitlement (OWNER/ADMIN)' })
  grant(@CurrentUser() actor: IdentityActor, @Param('id') id: string, @Body() dto: GrantEntitlementDto) {
    return this.entitlements.grant(actor, id, dto);
  }

  @Delete(':entitlementId')
  @ApiOperation({ summary: 'Revoke an entitlement (OWNER/ADMIN); the row is kept with isActive=false' })
  revoke(
    @CurrentUser() actor: IdentityActor,
    @Param('id') id: string,
    @Param('entitlementId') entitlementId: string,
  ) {
    return this.entitlements.revoke(actor, id, entitlementId);
  }
}
