import { Body, Controller, Get, HttpCode, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { AdminAuthService } from './admin-auth.service';
import { AdminJwtGuard } from './admin-jwt.guard';
import { AuthUser } from '../auth/auth.types';
import { PermissionGuard } from '../auth/guards/permission.guard';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { PlatformOnly } from '../auth/merchant-scope';
import { PermissionCodes } from '../auth/permissions.constants';

class LoginDto {
  @ApiProperty({ description: 'Admin user email address', example: 'admin@golink.co.ls' })
  @IsEmail() email!: string;

  @ApiProperty({ description: 'Admin user password', example: 'supersecret' })
  @IsString() password!: string;
}

class ChangePasswordDto {
  @ApiProperty() @IsString() currentPassword!: string;

  @ApiProperty({ minLength: 12 }) @IsString() @MinLength(12) @MaxLength(200) newPassword!: string;
}

class CreateAdminDto {
  @ApiProperty({ description: 'Admin email address', example: 'admin@golink.co.ls' })
  @IsEmail() email!: string;

  @ApiProperty({ description: 'Display name', example: 'Golink Admin' })
  @IsString() name!: string;

  @ApiProperty({ description: 'Initial password (change after first login)', example: 'changeme123' })
  @IsString() password!: string;
}

@ApiTags('auth')
@Controller('auth')
export class AdminAuthController {
  constructor(private readonly adminAuth: AdminAuthService) {}

  @Post('login')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Admin login',
    description: `Authenticates an admin user and returns a JWT token.

Pass the returned \`access_token\` as \`Authorization: Bearer <token>\` on all admin endpoints.

Tokens are valid for 24 hours. Re-authenticate when a 401 is received.`,
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful',
    schema: {
      example: {
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…',
        user: { id: 'uuid', email: 'admin@golink.co.ls', name: 'Golink Admin', roles: ['SUPER_ADMIN'] },
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Invalid email or password' })
  login(@Body() dto: LoginDto) {
    return this.adminAuth.login(dto.email, dto.password);
  }

  @Get('me')
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user', description: 'Returns the profile, roles, and permissions for the authenticated admin user.' })
  @ApiResponse({ status: 200, description: 'Current user profile with roles and permissions' })
  me(@Req() req: { user: AuthUser }) {
    return this.adminAuth.getMe(req.user.id);
  }

  @Post('change-password')
  @HttpCode(204)
  @UseGuards(AdminJwtGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Change your own password',
    description: 'Needs the current password. Not an access change, so no second approver; changing someone else\'s password goes through PATCH /users/:id and 4-eyes.',
  })
  async changePassword(@Req() req: { user: AuthUser }, @Body() dto: ChangePasswordDto) {
    await this.adminAuth.changeOwnPassword(req.user.id, dto.currentPassword, dto.newPassword);
  }

  @Post('seed')
  @ApiOperation({
    summary: 'Bootstrap super admin',
    description: `One-time setup: creates the first super admin account and seeds all RBAC permissions and built-in roles.

**Run once** after deploying to a fresh database. Refused with 403 once any user exists.`,
  })
  @ApiResponse({ status: 201, description: 'Super admin created and RBAC seeded' })
  seed(@Body() dto: CreateAdminDto) {
    return this.adminAuth.createAdmin(dto.email, dto.name, dto.password);
  }

  @Post('admin/seed')
  @ApiOperation({ summary: 'Bootstrap super admin (alias)', description: 'Alias for POST /auth/seed — provided for convenience.' })
  seedAlias(@Body() dto: CreateAdminDto) {
    return this.adminAuth.createAdmin(dto.email, dto.name, dto.password);
  }

  @Post('bootstrap')
  @UseGuards(AdminJwtGuard, PermissionGuard)
  @PlatformOnly()
  @RequirePermission(PermissionCodes.ROLES_MANAGE)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Re-run RBAC bootstrap',
    description: 'Adds permissions and built-in roles that are new in this release. Never changes existing grants or 4-eyes flags (those go through the roles API and a second approver). Platform admins only.',
  })
  @ApiResponse({ status: 201, description: 'Bootstrap complete', schema: { example: { ok: true } } })
  bootstrap() {
    return this.adminAuth.bootstrapRbac().then(() => ({ ok: true }));
  }
}
