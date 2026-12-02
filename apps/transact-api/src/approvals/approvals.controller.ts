import {
  Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly } from '../auth/merchant-scope';
import { PermissionCodes } from '../auth/permissions.constants';
import { AuthUser } from '../auth/auth.types';
import { ApprovalsService } from './approvals.service';

class ReviewDto {
  @IsOptional() @IsString() @MaxLength(1000) notes?: string;
}

class BreakGlassDto {
  @IsString() @MinLength(10) @MaxLength(1000) reason!: string;
}

@ApiTags('Approvals')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@Controller('approvals')
export class ApprovalsController {
  constructor(private readonly approvals: ApprovalsService) {}

  @Get()
  @RequirePermission(PermissionCodes.APPROVALS_READ)
  @ApiOperation({ summary: 'List approval requests' })
  findAll(@Req() req: { user: AuthUser }, @Query('status') status?: string) {
    return this.approvals.findAll(req.user, status);
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.APPROVALS_READ)
  @ApiOperation({ summary: 'Get an approval request' })
  findOne(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.approvals.findOneFor(req.user, id);
  }

  @Post(':id/approve')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.APPROVALS_REVIEW)
  @ApiOperation({ summary: 'Approve a pending request (must not be the requester)' })
  approve(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: ReviewDto) {
    return this.approvals.approve(req.user, id, dto.notes);
  }

  @Post(':id/reject')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.APPROVALS_REVIEW)
  @ApiOperation({ summary: 'Reject a pending request' })
  reject(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: ReviewDto) {
    return this.approvals.reject(req.user, id, dto.notes);
  }

  @Post(':id/break-glass')
  @PlatformOnly()
  @ApiOperation({
    summary: 'Execute your own pending request without a second approver (emergency only)',
    description: 'Requires a reason. The action is recorded as break-glass and stays flagged until a different administrator acknowledges it.',
  })
  breakGlass(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: BreakGlassDto) {
    return this.approvals.breakGlass(req.user, id, dto.reason);
  }

  @Post(':id/acknowledge')
  @PlatformOnly()
  @RequirePermission(PermissionCodes.APPROVALS_REVIEW)
  @ApiOperation({ summary: 'Acknowledge a break-glass action taken by another administrator' })
  acknowledge(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: ReviewDto) {
    return this.approvals.acknowledge(req.user, id, dto.notes);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Cancel a pending request (requester only)' })
  cancel(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.approvals.cancel(req.user, id);
  }
}
