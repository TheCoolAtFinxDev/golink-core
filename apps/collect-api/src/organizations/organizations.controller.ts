import { Body, Controller, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/organization-access';
import {
  CreateBillerDto,
  CreateOrganizationDto,
  OrganizationsService,
  UpdateOrganizationDto,
} from './organizations.service';
import { OrganizationType } from '../../generated/prisma';

@ApiTags('organizations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgs: OrganizationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create an organisation' })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateOrganizationDto) {
    return this.orgs.create(req.user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List organisations' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('type') type?: OrganizationType,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.orgs.findAll(req.user, {
      type,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an organisation' })
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.orgs.findOne(req.user, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update an organisation' })
  update(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateOrganizationDto) {
    return this.orgs.update(req.user, id, dto);
  }

  @Post(':id/billers')
  @ApiOperation({ summary: 'Add a biller to an organisation' })
  addBiller(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: CreateBillerDto) {
    return this.orgs.addBiller(req.user, id, dto);
  }

  @Get(':id/billers')
  @ApiOperation({ summary: 'List billers for an organisation' })
  findBillers(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.orgs.findBillers(req.user, id);
  }
}
