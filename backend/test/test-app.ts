import type { Type } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { startMigratedDatabase } from './test-database.ts';

export const APP_URL = 'http://localhost:3000';

export interface TestApp {
  app: NestExpressApplication;
  stop(): Promise<void>;
}

/** Starts the whole API on a test database, with extra controllers if given. */
export async function startTestApp(controllers: Type[] = []): Promise<TestApp> {
  const database = await startMigratedDatabase();
  process.env.DATABASE_URL = database.url;
  process.env.APP_URL = APP_URL;
  process.env.SESSION_SECRET = 'only-for-tests-only-for-tests-only';

  // Imported here because the configuration is read when the module loads.
  const { AppModule } = await import('../src/app.module.ts');
  const { configureApp } = await import('../src/configure-app.ts');
  const module = await Test.createTestingModule({
    imports: [AppModule],
    controllers,
  }).compile();
  const app = module.createNestApplication<NestExpressApplication>();
  configureApp(app);
  await app.init();
  return {
    app,
    stop: async () => {
      await app.close();
      await database.stop();
    },
  };
}
