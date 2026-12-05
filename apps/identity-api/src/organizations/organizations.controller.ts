import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/current-user.decorator';
import type { IdentityActor } from '../auth/identity-access';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import {
  AddMembershipDto,
  CreateOrganizationDto,
  OrganizationsService,
  UpdateMembershipDto,
  UpdateOrganizationDto,
} from './organizations.service';

@ApiTags('organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgs: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create an organization; the caller becomes its OWNER' })
  create(@CurrentUser() actor: IdentityActor, @Body() dto: CreateOrganizationDto) {
    return this.orgs.create(actor, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List organizations the caller is an active member of' })
  findAll(
    @CurrentUser() actor: IdentityActor,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.orgs.findAll(actor, {
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an organization with its active memberships' })
  findOne(@CurrentUser() actor: IdentityActor, @Param('id') id: string) {
    return this.orgs.findOne(actor, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an organization (OWNER/ADMIN)' })
  update(@CurrentUser() actor: IdentityActor, @Param('id') id: string, @Body() dto: UpdateOrganizationDto) {
    return this.orgs.update(actor, id, dto);
  }

  @Get(':id/memberships')
  @ApiOperation({ summary: 'List memberships of an organization' })
  listMemberships(@CurrentUser() actor: IdentityActor, @Param('id') id: string) {
    return this.orgs.listMemberships(actor, id);
  }

  @Post(':id/memberships')
  @ApiOperation({ summary: 'Add an existing identity user to an organization (OWNER/ADMIN)' })
  addMembership(@CurrentUser() actor: IdentityActor, @Param('id') id: string, @Body() dto: AddMembershipDto) {
    return this.orgs.addMembership(actor, id, dto);
  }

  @Patch(':id/memberships/:membershipId')
  @ApiOperation({ summary: 'Change a membership role or deactivate it (OWNER/ADMIN)' })
  updateMembership(
    @CurrentUser() actor: IdentityActor,
    @Param('id') id: string,
    @Param('membershipId') membershipId: string,
    @Body() dto: UpdateMembershipDto,
  ) {
    return this.orgs.updateMembership(actor, id, membershipId, dto);
  }

  @Delete(':id/memberships/:membershipId')
  @ApiOperation({ summary: 'Deactivate a membership (OWNER/ADMIN); the last active OWNER cannot be removed' })
  removeMembership(
    @CurrentUser() actor: IdentityActor,
    @Param('id') id: string,
    @Param('membershipId') membershipId: string,
  ) {
    return this.orgs.removeMembership(actor, id, membershipId);
  }
}
