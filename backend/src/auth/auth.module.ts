import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { InvitationsModule } from '../invitations/invitations.module.ts';
import { UsersModule } from '../users/users.module.ts';
import { AuthController } from './auth.controller.ts';
import { AuthenticationGuard } from './authentication.guard.ts';
import { LoginDelaysService } from './login-delays.service.ts';
import { LoginService } from './login.service.ts';
import { OriginGuard } from './origin.guard.ts';
import { PasswordService } from './password.service.ts';
import { SignUpService } from './sign-up.service.ts';

@Module({
  imports: [InvitationsModule, UsersModule],
  controllers: [AuthController],
  providers: [
    // They apply to every endpoint of the app, in this order.
    { provide: APP_GUARD, useClass: OriginGuard },
    { provide: APP_GUARD, useClass: AuthenticationGuard },
    LoginDelaysService,
    LoginService,
    PasswordService,
    SignUpService,
  ],
})
export class AuthModule {}
