import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards, OnModuleInit, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly } from '../auth/merchant-scope';
import { AuthUser } from '../auth/auth.types';
import { ApprovalsService } from '../approvals/approvals.service';
import { FourEyesActions } from '../approvals/four-eyes';
import { PermissionCodes } from '../auth/permissions.constants';
import { RolesService } from './roles.service';

class CreateRoleDto {
  @IsString() @IsNotEmpty() name!: string;
  @IsOptional() @IsString() description?: string;
}

class UpdateRoleDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

class SetPermissionDto {
  @IsBoolean() requires4Eyes!: boolean;
}

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@PlatformOnly()
@Controller('roles')
export class RolesController implements OnModuleInit {
  constructor(
    private readonly roles: RolesService,
    private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit() {
    const reg = this.approvals.registerExecutor.bind(this.approvals);
    reg(FourEyesActions.ROLE_CREATE, (p) => this.roles.create(p['dto'] as never));
    reg(FourEyesActions.ROLE_UPDATE, (p) => this.roles.update(p['roleId'] as string, p['dto'] as never));
    reg(FourEyesActions.ROLE_PERMISSION_SET, (p) =>
      this.roles.setPermission(p['roleId'] as string, p['permissionId'] as string, p['requires4Eyes'] as boolean),
    );
    reg(FourEyesActions.ROLE_PERMISSION_REMOVE, (p) => this.roles.removePermission(p['roleId'] as string, p['permissionId'] as string));
  }

  @Get()
  @RequirePermission(PermissionCodes.ROLES_READ)
  @ApiOperation({ summary: 'List all roles with their permissions' })
  findAll() {
    return this.roles.findAll();
  }

  @Get('permissions')
  @RequirePermission(PermissionCodes.ROLES_READ)
  @ApiOperation({ summary: 'List all available permissions' })
  listPermissions() {
    return this.roles.listPermissions();
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.ROLES_READ)
  @ApiOperation({ summary: 'Get a role by id' })
  findOne(@Param('id') id: string) {
    return this.roles.findOne(id);
  }

  @Post()
  @RequirePermission(PermissionCodes.ROLES_MANAGE)
  @ApiOperation({ summary: 'Create a custom role — needs a second approver' })
  create(@Req() req: { user: AuthUser }, @Body() dto: CreateRoleDto) {
    return this.approvals.gate(req.user, {
      action: FourEyesActions.ROLE_CREATE,
      resourceType: 'SystemRole',
      payload: { dto: { ...dto } },
      requesterNotes: `New role ${dto.name}`,
    });
  }

  @Patch(':id')
  @RequirePermission(PermissionCodes.ROLES_MANAGE)
  @ApiOperation({ summary: 'Update a role — needs a second approver' })
  async update(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: UpdateRoleDto) {
    await this.roles.findOne(id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.ROLE_UPDATE,
      resourceType: 'SystemRole',
      resourceId: id,
      payload: { roleId: id, dto: { ...dto } },
    });
  }

  @Post(':id/permissions/:permissionId')
  @RequirePermission(PermissionCodes.ROLES_MANAGE)
  @ApiOperation({ summary: 'Grant a permission to a role / set its 4-eyes flag — needs a second approver' })
  async setPermission(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Param('permissionId') permissionId: string,
    @Body() dto: SetPermissionDto,
  ) {
    await this.roles.findOne(id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.ROLE_PERMISSION_SET,
      resourceType: 'SystemRole',
      resourceId: id,
      payload: { roleId: id, permissionId, requires4Eyes: dto.requires4Eyes },
    });
  }

  @Delete(':id/permissions/:permissionId')
  @RequirePermission(PermissionCodes.ROLES_MANAGE)
  @ApiOperation({ summary: 'Remove a permission from a role — needs a second approver' })
  async removePermission(@Req() req: { user: AuthUser }, @Param('id') id: string, @Param('permissionId') permissionId: string) {
    await this.roles.findOne(id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.ROLE_PERMISSION_REMOVE,
      resourceType: 'SystemRole',
      resourceId: id,
      payload: { roleId: id, permissionId },
    });
  }
}
