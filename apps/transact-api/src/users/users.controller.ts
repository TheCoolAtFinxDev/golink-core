import {
  Body, Controller, Delete, Get, OnModuleInit, Param, Patch, Post, Query, Req, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminJwtGuard } from '../admin-auth/admin-jwt.guard';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly } from '../auth/merchant-scope';
import { PermissionCodes } from '../auth/permissions.constants';
import { AuthUser } from '../auth/auth.types';
import { UsersService } from './users.service';
import { ApprovalsService } from '../approvals/approvals.service';
import { ExecutionContext, FourEyesActions } from '../approvals/four-eyes';
import { hashPassword } from '../auth/password.util';
import { CreateUserDto, ListUsersDto, MembershipInputDto, UpdateUserDto } from './dto/users.dto';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(AdminJwtGuard, PermissionGuard)
@PlatformOnly()
@Controller('users')
export class UsersController implements OnModuleInit {
  constructor(
    private readonly users: UsersService,
    private readonly approvals: ApprovalsService,
  ) {}

  onModuleInit() {
    // Service methods take an actor only for read-back; the approval itself is the authorisation.
    const as = (ctx: ExecutionContext) => ({ id: ctx.approverId ?? ctx.requesterId, isSuperAdmin: true }) as AuthUser;
    const reg = this.approvals.registerExecutor.bind(this.approvals);
    reg(FourEyesActions.USER_CREATE, (p, ctx) => this.users.create(as(ctx), p['dto'] as never));
    reg(FourEyesActions.USER_UPDATE, (p, ctx) => this.users.update(as(ctx), p['userId'] as string, p['dto'] as never));
    reg(FourEyesActions.USER_DEACTIVATE, (p, ctx) => this.users.deactivate(as(ctx), p['userId'] as string));
    reg(FourEyesActions.MEMBERSHIP_ADD, (p, ctx) => this.users.addMembership(as(ctx), p['userId'] as string, p['dto'] as never));
    reg(FourEyesActions.MEMBERSHIP_UPDATE, (p, ctx) =>
      this.users.updateMembership(as(ctx), p['userId'] as string, p['membershipId'] as string, p['dto'] as never),
    );
    reg(FourEyesActions.MEMBERSHIP_DEACTIVATE, (p, ctx) =>
      this.users.deactivateMembership(as(ctx), p['userId'] as string, p['membershipId'] as string),
    );
  }

  @Get()
  @RequirePermission(PermissionCodes.USERS_READ)
  @ApiOperation({ summary: 'List system users' })
  findAll(@Req() req: { user: AuthUser }, @Query() query: ListUsersDto) {
    return this.users.findAll(req.user, query);
  }

  @Get(':id')
  @RequirePermission(PermissionCodes.USERS_READ)
  @ApiOperation({ summary: 'Get system user by id' })
  findOne(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    return this.users.findOne(req.user, id);
  }

  @Post()
  @RequirePermission(PermissionCodes.USERS_MANAGE)
  @ApiOperation({ summary: 'Create a system user — needs a second approver' })
  create(@Req() req: { user: AuthUser }, @Body() dto: CreateUserDto) {
    return this.approvals.gate(req.user, {
      action: FourEyesActions.USER_CREATE,
      resourceType: 'SystemUser',
      payload: { dto: withHashedPassword(dto) },
      requesterNotes: `New user ${dto.email}`,
    });
  }

  @Patch(':id')
  @RequirePermission(PermissionCodes.USERS_MANAGE)
  @ApiOperation({ summary: 'Update a system user — needs a second approver' })
  async update(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: UpdateUserDto) {
    await this.users.findOne(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.USER_UPDATE,
      resourceType: 'SystemUser',
      resourceId: id,
      payload: { userId: id, dto: withHashedPassword(dto) },
    });
  }

  @Delete(':id')
  @RequirePermission(PermissionCodes.USERS_MANAGE)
  @ApiOperation({ summary: 'Deactivate a system user — needs a second approver' })
  async deactivate(@Req() req: { user: AuthUser }, @Param('id') id: string) {
    await this.users.findOne(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.USER_DEACTIVATE,
      resourceType: 'SystemUser',
      resourceId: id,
      payload: { userId: id },
    });
  }

  @Post(':id/memberships')
  @RequirePermission(PermissionCodes.USERS_MANAGE)
  @ApiOperation({ summary: 'Add a merchant membership — needs a second approver' })
  async addMembership(@Req() req: { user: AuthUser }, @Param('id') id: string, @Body() dto: MembershipInputDto) {
    await this.users.findOne(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.MEMBERSHIP_ADD,
      resourceType: 'SystemUser',
      resourceId: id,
      payload: { userId: id, dto: { ...dto } },
    });
  }

  @Patch(':id/memberships/:membershipId')
  @RequirePermission(PermissionCodes.USERS_MANAGE)
  @ApiOperation({ summary: 'Update a membership — needs a second approver' })
  async updateMembership(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Param('membershipId') membershipId: string,
    @Body() dto: MembershipInputDto,
  ) {
    await this.users.findOne(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.MEMBERSHIP_UPDATE,
      resourceType: 'SystemUser',
      resourceId: id,
      payload: { userId: id, membershipId, dto: { ...dto } },
    });
  }

  @Delete(':id/memberships/:membershipId')
  @RequirePermission(PermissionCodes.USERS_MANAGE)
  @ApiOperation({ summary: 'Deactivate a membership — needs a second approver' })
  async deactivateMembership(
    @Req() req: { user: AuthUser },
    @Param('id') id: string,
    @Param('membershipId') membershipId: string,
  ) {
    await this.users.findOne(req.user, id);
    return this.approvals.gate(req.user, {
      action: FourEyesActions.MEMBERSHIP_DEACTIVATE,
      resourceType: 'SystemUser',
      resourceId: id,
      payload: { userId: id, membershipId },
    });
  }
}

/** Approval payloads are stored: keep a hash, never the password itself. */
function withHashedPassword<T extends { password?: string }>(dto: T): Omit<T, 'password'> & { passwordHash?: string } {
  const { password, ...rest } = dto;
  return password?.trim() ? { ...rest, passwordHash: hashPassword(password.trim()) } : rest;
}
