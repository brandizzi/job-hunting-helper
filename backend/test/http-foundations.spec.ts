import { Body, Controller, Get, Logger, Post, Req } from '@nestjs/common';
import { IsEmail } from 'class-validator';
import type { Request } from 'express';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { TooManyAttemptsError } from '../src/auth/auth.errors.ts';
import { CurrentUserId } from '../src/auth/current-user-id.decorator.ts';
import { Public } from '../src/auth/public.decorator.ts';
import { Session } from '../src/auth/session.entity.ts';
import { APP_URL, startTestApp, type TestApp } from './test-app.ts';

const { jest } = import.meta;
const DAY_MS = 24 * 60 * 60 * 1000;

class EmailBody {
  @IsEmail()
  email!: string;
}

/** Endpoints that exist only in this test. */
@Controller('test')
class TestController {
  @Public()
  @Post('login')
  login(@Req() req: Request) {
    req.session.userId = 'ann';
  }

  @Get('private')
  private(@CurrentUserId() userId: string) {
    return { userId };
  }

  @Public()
  @Post('email')
  email(@Body() body: EmailBody) {
    return body;
  }

  @Public()
  @Get('wait')
  wait() {
    throw new TooManyAttemptsError(8);
  }

  @Public()
  @Get('failure')
  failure() {
    throw new Error('internal details');
  }
}

describe('HTTP foundations', () => {
  let testApp: TestApp | undefined;

  beforeAll(async () => {
    testApp = await startTestApp([TestController]);
  });

  beforeEach(async () => {
    await testApp!.app.get(DataSource).query('TRUNCATE session');
  });

  afterAll(async () => {
    await testApp?.stop();
  });

  /** A browser, which keeps its cookies. */
  function browser() {
    return request.agent(testApp!.app.getHttpServer());
  }

  function sessions(): Promise<Session[]> {
    return testApp!.app.get(DataSource).getRepository(Session).find();
  }

  describe('sessions', () => {
    it('are required, except on public endpoints', async () => {
      await browser()
        .get('/api/test/private')
        .expect(401, { code: 'unauthorized', message: 'Unauthorized' });
    });

    it('remember the user, in PostgreSQL', async () => {
      const agent = browser();
      await agent.post('/api/test/login').set('Origin', APP_URL).expect(201);
      await agent.get('/api/test/private').expect(200, { userId: 'ann' });

      const [session, ...others] = await sessions();
      expect(others).toEqual([]);
      expect(session?.sess.userId).toBe('ann');
      const days = (session!.expire.getTime() - Date.now()) / DAY_MS;
      expect(days).toBeCloseTo(30, 1);
    });

    it('use a cookie that scripts and other sites cannot use', async () => {
      const response = await browser()
        .post('/api/test/login')
        .set('Origin', APP_URL);
      expect(response.headers['set-cookie']?.[0]).toMatch(
        /^session=.+; Path=\/; Expires=.+; HttpOnly; SameSite=Strict$/,
      );
    });

    it('last 30 days from the latest request', async () => {
      const agent = browser();
      await agent.post('/api/test/login').set('Origin', APP_URL);
      const soon = new Date(Date.now() + DAY_MS);
      const repository = testApp!.app.get(DataSource).getRepository(Session);
      await repository.updateAll({ expire: soon });

      const response = await agent.get('/api/test/private').expect(200);

      expect(response.headers['set-cookie']).toHaveLength(1);
      const [session] = await sessions();
      expect(session!.expire.getTime()).toBeGreaterThan(
        Date.now() + 29 * DAY_MS,
      );
    });

    it('end when deleted from the database', async () => {
      const agent = browser();
      await agent.post('/api/test/login').set('Origin', APP_URL);
      await testApp!.app.get(DataSource).query('TRUNCATE session');

      await agent.get('/api/test/private').expect(401);
      expect(await sessions()).toEqual([]);
    });

    it('are not created for visitors', async () => {
      await browser().get('/api/health').expect(200);
      expect(await sessions()).toEqual([]);
    });
  });

  describe('changes from another site', () => {
    it('are refused, even on public endpoints', async () => {
      await browser()
        .post('/api/test/login')
        .set('Origin', 'https://evil.example.com')
        .expect(403, { code: 'forbidden', message: 'Forbidden' });
      await browser().post('/api/test/login').expect(403);
      expect(await sessions()).toEqual([]);
    });
  });

  describe('errors', () => {
    function postEmail(body: string | object) {
      return browser()
        .post('/api/test/email')
        .set('Origin', APP_URL)
        .type('json')
        .send(body);
    }

    it('list the messages of invalid and unknown fields', async () => {
      const response = await postEmail({ email: 'ann', admin: true });
      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        code: 'invalid_fields',
        message: 'Some fields are invalid',
        fields: {
          email: ['email must be an email'],
          admin: ['property admin should not exist'],
        },
      });
    });

    it('have the same format for a body that cannot be read', async () => {
      await postEmail('{"email":').expect(400, {
        code: 'bad_request',
        message: 'Bad Request',
      });
      const tooLarge = await postEmail({ email: 'a'.repeat(1024 * 1024) });
      expect(tooLarge.status).toBe(413);
      expect(tooLarge.body).toHaveProperty('code');
    });

    it('have the same format for an unknown address', async () => {
      await browser()
        .get('/api/unknown')
        .expect(404, { code: 'not_found', message: 'Not Found' });
    });

    it('tell how long to wait', async () => {
      await browser()
        .get('/api/test/wait')
        .expect(429)
        .expect('Retry-After', '8');
    });

    it('are logged, but not revealed, when unexpected', async () => {
      const log = jest.spyOn(Logger.prototype, 'error').mockImplementation();
      await browser().get('/api/test/failure').expect(500, {
        code: 'internal_server_error',
        message: 'Internal Server Error',
      });
      expect(log).toHaveBeenCalledWith(
        expect.stringContaining('internal details'),
      );
      log.mockRestore();
    });
  });
});
