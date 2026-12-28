import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvitationsModule } from '../invitations/invitations.module.ts';
import { User } from '../users/user.entity.ts';
import { AuthenticationGuard } from './authentication.guard.ts';
import { LoginDelaysService } from './login-delays.service.ts';
import { LoginService } from './login.service.ts';
import { OriginGuard } from './origin.guard.ts';
import { PasswordService } from './password.service.ts';
import { SignUpService } from './sign-up.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([User]), InvitationsModule],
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
