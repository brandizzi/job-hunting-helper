import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity.ts';
import { UsersService } from './users.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UsersService],
  // The repository is exported too, for the services that manage accounts.
  exports: [TypeOrmModule, UsersService],
})
export class UsersModule {}
