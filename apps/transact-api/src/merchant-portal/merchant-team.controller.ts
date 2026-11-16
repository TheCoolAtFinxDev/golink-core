import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { MerchantAuthUser } from '../auth/auth.types';
import { MerchantJwtGuard } from '../merchant-auth/merchant-jwt.guard';
import { InviteTeamMemberDto, UpdateTeamMemberDto } from './dto/merchant-team.dto';
import { assertAdmin } from './merchant-developers.controller';
import { MerchantTeamService } from './merchant-team.service';

type Req = { user: MerchantAuthUser };

@ApiTags('Merchant Portal')
@ApiBearerAuth()
@UseGuards(MerchantJwtGuard)
@Controller('merchant-portal/team')
export class MerchantTeamController {
  constructor(private readonly team: MerchantTeamService) {}

  @Get()
  @ApiOperation({ summary: "List the merchant's portal users" })
  list(@Req() req: Req) {
    return this.team.list(req.user.merchantId);
  }

  @Post('invite')
  @ApiOperation({ summary: 'Invite a team member (ADMIN). Returns the invite link to share.' })
  invite(@Req() req: Req, @Body() dto: InviteTeamMemberDto) {
    assertAdmin(req.user);
    return this.team.invite(req.user, dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: "Change a member's role or disable/re-enable them (ADMIN)" })
  update(@Req() req: Req, @Param('id') id: string, @Body() dto: UpdateTeamMemberDto) {
    assertAdmin(req.user);
    return this.team.update(req.user, id, dto);
  }
}
