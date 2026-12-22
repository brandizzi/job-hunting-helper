import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import {
  PostgreSqlContainer,
  type StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import request from 'supertest';
import { DataSource } from 'typeorm';

describe('GET /api/health', () => {
  let container: StartedPostgreSqlContainer | undefined;
  let app: NestExpressApplication;

  beforeAll(async () => {
    // TEST_DATABASE_URL points the tests to an existing, disposable database.
    let url = process.env.TEST_DATABASE_URL;
    if (!url) {
      container = await new PostgreSqlContainer('postgres:18-alpine').start();
      url = container.getConnectionUri();
    }
    process.env.DATABASE_URL = url;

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
    await container?.stop();
  });

  it('answers when PostgreSQL is reachable', async () => {
    await request(app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok' });
  });

  it('has a database that migrations can run on', async () => {
    await expect(app.get(DataSource).runMigrations()).resolves.toEqual([]);
  });
});
