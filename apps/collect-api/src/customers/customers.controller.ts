import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/organization-access';
import {
  BankAccountDto,
  CreateCustomerDto,
  CustomersService,
  UpdateCustomerDto,
} from './customers.service';

@ApiTags('customers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a customer (with optional profile, address, employer)' })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateCustomerDto) {
    return this.customers.create(req.user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List customers' })
  findAll(
    @Req() req: AuthenticatedRequest,
    @Query('organizationId') organizationId?: string,
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
  ) {
    return this.customers.findAll(req.user, {
      organizationId,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a customer with all profile data' })
  findOne(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.customers.findOne(req.user, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update customer, KYC profile, address or employer (all upserted)' })
  update(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateCustomerDto) {
    return this.customers.update(req.user, id, dto);
  }

  @Post(':id/bank-accounts')
  @ApiOperation({ summary: 'Add a bank account for a customer' })
  addBankAccount(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Body() dto: BankAccountDto) {
    return this.customers.addBankAccount(req.user, id, dto);
  }

  @Get(':id/bank-accounts')
  @ApiOperation({ summary: 'List bank accounts for a customer' })
  getBankAccounts(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.customers.getBankAccounts(req.user, id);
  }

  @Delete(':id/bank-accounts/:accountId')
  @ApiOperation({ summary: 'Remove a bank account' })
  deleteBankAccount(@Req() req: AuthenticatedRequest, @Param('id') id: string, @Param('accountId') accountId: string) {
    return this.customers.deleteBankAccount(req.user, id, accountId);
  }
}
