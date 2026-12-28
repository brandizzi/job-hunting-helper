import request from 'supertest';
import { startTestApp, type TestApp } from './test-app.ts';

describe('GET /api/health', () => {
  let testApp: TestApp | undefined;

  beforeAll(async () => {
    testApp = await startTestApp();
  });

  afterAll(async () => {
    await testApp?.stop();
  });

  it('answers without a login when PostgreSQL is reachable', async () => {
    await request(testApp!.app.getHttpServer())
      .get('/api/health')
      .expect(200, { status: 'ok' });
  });
});
