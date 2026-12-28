import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvitationsModule } from '../invitations/invitations.module.ts';
import { User } from '../users/user.entity.ts';
import { LoginDelaysService } from './login-delays.service.ts';
import { LoginService } from './login.service.ts';
import { SignUpService } from './sign-up.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([User]), InvitationsModule],
  providers: [LoginDelaysService, LoginService, SignUpService],
})
export class AuthModule {}
