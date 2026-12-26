import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Invitation } from './invitation.entity.ts';
import { InvitationsService } from './invitations.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Invitation])],
  providers: [InvitationsService],
  exports: [InvitationsService],
})
export class InvitationsModule {}
