import { PostgreSqlContainer } from '@testcontainers/postgresql';

export interface TestDatabase {
  url: string;
  stop(): Promise<void>;
}

/** Starts PostgreSQL, or uses the disposable database in TEST_DATABASE_URL. */
export async function startTestDatabase(): Promise<TestDatabase> {
  const url = process.env.TEST_DATABASE_URL;
  if (url) return { url, stop: async () => {} };

  const container = await new PostgreSqlContainer('postgres:18-alpine').start();
  return {
    url: container.getConnectionUri(),
    stop: async () => {
      await container.stop();
    },
  };
}
