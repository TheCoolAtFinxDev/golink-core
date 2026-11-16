import { Body, Controller, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';
import { AUTH_RULE, RateLimit } from '../common/rate-limit';
import { StaffAuthService } from './staff-auth.service';

class LoginDto {
  @IsEmail() email!: string;
  @IsString() password!: string;
}

@ApiTags('staff-auth')
@Controller('staff-auth')
export class StaffAuthController {
  constructor(private readonly staffAuth: StaffAuthService) {}

  @Post('login')
  @RateLimit(AUTH_RULE)
  @ApiOperation({ summary: 'Golink staff login — for administering the VetX platform itself' })
  login(@Body() dto: LoginDto) {
    return this.staffAuth.login(dto.email, dto.password);
  }
}
