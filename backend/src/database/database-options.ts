import type { DataSourceOptions } from 'typeorm';
import { CreateAccounts1798000000000 } from './migrations/1798000000000-create-accounts.ts';
import { SnakeNamingStrategy } from './snake-naming.strategy.ts';

/** Shared by the app, the migration commands and the integration tests. */
export function databaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,
    // List every entity and migration class here.
    entities: [],
    migrations: [CreateAccounts1798000000000],
    namingStrategy: new SnakeNamingStrategy(),
    // The schema changes only through migrations (TRD 4.1).
    synchronize: false,
    migrationsRun: false,
  };
}
