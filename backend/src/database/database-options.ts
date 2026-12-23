import type { DataSourceOptions } from 'typeorm';
import { Applicant } from '../applicants/applicant.entity.ts';
import { Session } from '../auth/session.entity.ts';
import { Invitation } from '../invitations/invitation.entity.ts';
import { User } from '../users/user.entity.ts';
import { CreateAccounts1798000000000 } from './migrations/1798000000000-create-accounts.ts';
import { SnakeNamingStrategy } from './snake-naming.strategy.ts';

/** Shared by the app, the migration commands and the integration tests. */
export function databaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    // List every entity and migration class here.
    entities: [User, Applicant, Invitation, Session],
    migrations: [CreateAccounts1798000000000],
    namingStrategy: new SnakeNamingStrategy(),
    // Makes UUIDs with gen_random_uuid(), which needs no extension since
    // PostgreSQL 13.
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // The schema changes only through migrations (TRD 4.1).
    synchronize: false,
    migrationsRun: false,
  };
}
