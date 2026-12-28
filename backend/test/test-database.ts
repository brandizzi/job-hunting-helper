import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import { databaseOptions } from '../src/database/database-options.ts';

export interface TestDatabase {
  url: string;
  stop(): Promise<void>;
}

/** Starts PostgreSQL, or uses the disposable database in TEST_DATABASE_URL. */
export async function startTestDatabase(): Promise<TestDatabase> {
  const url = process.env.TEST_DATABASE_URL;
  if (url) {
    return { url, stop: async () => {} };
  }

  const container = await new PostgreSqlContainer('postgres:18-alpine').start();
  return {
    url: container.getConnectionUri(),
    stop: async () => {
      await container.stop();
    },
  };
}

export interface MigratedDatabase {
  url: string;
  dataSource: DataSource;
  stop(): Promise<void>;
}

/** Starts a test database and applies all migrations to it. */
export async function startMigratedDatabase(): Promise<MigratedDatabase> {
  const database = await startTestDatabase();
  const dataSource = new DataSource(databaseOptions(database.url));
  await dataSource.initialize();
  await dataSource.runMigrations();
  return {
    url: database.url,
    dataSource,
    stop: async () => {
      // Leaves a database from TEST_DATABASE_URL as empty as it was.
      while (await hasMigrations(dataSource)) {
        await dataSource.undoLastMigration();
      }
      await dataSource.destroy();
      await database.stop();
    },
  };
}

async function hasMigrations(dataSource: DataSource): Promise<boolean> {
  const rows = await dataSource.query('SELECT 1 FROM migrations LIMIT 1');
  return rows.length > 0;
}
