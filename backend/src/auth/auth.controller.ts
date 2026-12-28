import {
  Body,
  Controller,
  Get,
  HttpCode,
  Ip,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { UsersService } from '../users/users.service.ts';
import { ChangePasswordDto, LoginDto, SignUpDto, UserDto } from './auth.dto.ts';
import { CurrentUserId } from './current-user-id.decorator.ts';
import { LoginService } from './login.service.ts';
import { PasswordService } from './password.service.ts';
import { Public } from './public.decorator.ts';
import { endSession, startSession } from './request-session.ts';
import { SESSION_COOKIE } from './session-options.ts';
import { SignUpService } from './sign-up.service.ts';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly signUps: SignUpService,
    private readonly logins: LoginService,
    private readonly passwords: PasswordService,
    private readonly users: UsersService,
  ) {}

  /** Creates an account from an invitation, and logs the new user in. */
  @Public()
  @Post('signup')
  async signUp(
    @Body() body: SignUpDto,
    @Req() request: Request,
  ): Promise<UserDto> {
    const user = await this.signUps.signUp(body);
    await startSession(request, user.id);
    return new UserDto(user);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: LoginDto,
    @Ip() address: string,
    @Req() request: Request,
  ): Promise<UserDto> {
    const user = await this.logins.login({ ...body, address });
    await startSession(request, user.id);
    return new UserDto(user);
  }

  /** Public, so that logging out works after the session has expired. */
  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<void> {
    await endSession(request);
    response.clearCookie(SESSION_COOKIE);
  }

  /** Logs the user out everywhere else. */
  @Post('change-password')
  @HttpCode(204)
  async changePassword(
    @Body() body: ChangePasswordDto,
    @CurrentUserId() userId: string,
    @Ip() address: string,
    @Req() request: Request,
  ): Promise<void> {
    await this.passwords.change({ ...body, userId, address });
    await startSession(request, userId);
  }

  @Get('me')
  async me(@CurrentUserId() userId: string): Promise<UserDto> {
    const user = await this.users.find(userId);
    if (!user) {
      // The account was deleted while its session was open.
      throw new UnauthorizedException();
    }
    return new UserDto(user);
  }
}
