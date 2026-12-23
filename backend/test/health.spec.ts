import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { startTestDatabase, type TestDatabase } from './test-database.ts';

describe('GET /api/health', () => {
  let database: TestDatabase | undefined;
  let app: NestExpressApplication;

  beforeAll(async () => {
    database = await startTestDatabase();
    process.env.DATABASE_URL = database.url;

    // Imported here because the configuration is read when the module loads.
    const { AppModule } = await import('../src/app.module.ts');
    const { configureApp } = await import('../src/configure-app.ts');
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
    await database?.stop();
  });

  it('answers when PostgreSQL is reachable', async () => {
    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok' });
  });
});
