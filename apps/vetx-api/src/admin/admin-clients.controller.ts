import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { StaffJwtGuard } from '../staff-auth/staff-jwt.guard';
import { ClientAuthService } from '../client-auth/client-auth.service';
import { InviteClientUserDto } from '../client-auth/dto/client-auth.dto';
import { AdminClientsService } from './admin-clients.service';
import { CreateVetxClientDto } from './dto/admin.dto';
import { Audit } from '../audit/audit';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(StaffJwtGuard)
@Controller('admin/clients')
export class AdminClientsController {
  constructor(
    private readonly clients: AdminClientsService,
    private readonly clientAuth: ClientAuthService,
  ) {}

  @Post()
  @Audit('client.provision', 'client')
  @ApiOperation({ summary: 'Provision a new VetX client (internal system or external customer)' })
  create(@Body() dto: CreateVetxClientDto) {
    return this.clients.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all VetX clients' })
  list() {
    return this.clients.list();
  }

  @Get(':id')
  @Audit('client.read', 'client')
  @ApiOperation({ summary: 'Get a VetX client' })
  findOne(@Param('id') id: string) {
    return this.clients.findOne(id);
  }

  @Post(':id/rotate-key')
  @Audit('client.rotate_key', 'client')
  @ApiOperation({ summary: "Rotate a client's API key", description: 'Immediately invalidates the previous key — no overlap period.' })
  rotateKey(@Param('id') id: string) {
    return this.clients.rotateKey(id);
  }

  @Post(':id/invite')
  @Audit('client.invite_user', 'client')
  @ApiOperation({
    summary: "Bootstrap a client's first dashboard user",
    description: 'For a brand-new client with no VetxUser yet. Subsequent invites are self-service, via POST /client-auth/invite by that ADMIN user.',
  })
  invite(@Param('id') id: string, @Body() dto: InviteClientUserDto) {
    return this.clientAuth.invite(id, dto);
  }
}
