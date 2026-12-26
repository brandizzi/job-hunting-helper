import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module.ts';
import { type Environment, validateEnvironment } from './config/environment.ts';
import { databaseOptions } from './database/database-options.ts';
import { HealthModule } from './health/health.module.ts';
import { InvitationsModule } from './invitations/invitations.module.ts';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) =>
        databaseOptions(config.get('DATABASE_URL', { infer: true })),
    }),
    AuthModule,
    HealthModule,
    InvitationsModule,
  ],
})
export class AppModule {}
