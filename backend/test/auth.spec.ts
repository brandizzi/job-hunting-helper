import request from 'supertest';
import { DataSource } from 'typeorm';
import { InvitationsService } from '../src/invitations/invitations.service.ts';
import { APP_URL, startTestApp, type TestApp } from './test-app.ts';

const PASSWORD = 'correct horse';
const NEW_PASSWORD = 'battery staple';

type Browser = ReturnType<typeof request.agent>;

describe('/api/auth', () => {
  let testApp: TestApp | undefined;

  beforeAll(async () => {
    testApp = await startTestApp();
  });

  beforeEach(async () => {
    await testApp!.app
      .get(DataSource)
      .query('TRUNCATE "user", applicant, invitation, session');
  });

  afterAll(async () => {
    await testApp?.stop();
  });

  /** Keeps its cookies between requests. */
  function newBrowser(): Browser {
    return request.agent(testApp!.app.getHttpServer());
  }

  function post(browser: Browser, path: string, body: object = {}) {
    return browser.post(`/api/auth/${path}`).set('Origin', APP_URL).send(body);
  }

  async function invite(email?: string): Promise<string> {
    const invitations = testApp!.app.get(InvitationsService);
    const { token } = await invitations.create({ createdById: null, email });
    return token;
  }

  /** Signs up, and returns the browser that is logged in. */
  async function signUp(email: string): Promise<Browser> {
    const browser = newBrowser();
    const token = await invite();
    await post(browser, 'signup', { token, email, password: PASSWORD }).expect(
      201,
    );
    return browser;
  }

  /** The value of the cookie that identifies the session. */
  function sessionCookie(response: request.Response): string {
    const cookie = response.headers['set-cookie']?.[0] ?? '';
    return cookie.split(';')[0] ?? '';
  }

  describe('POST signup', () => {
    it('creates an account and logs the user in', async () => {
      const browser = newBrowser();
      const response = await post(browser, 'signup', {
        token: await invite(),
        email: 'ann@example.com',
        password: PASSWORD,
      }).expect(201);

      expect(response.body).toEqual({
        id: expect.any(String),
        email: 'ann@example.com',
      });
      await browser.get('/api/auth/me').expect(200, response.body);
    });

    it('refuses an invalid invitation', async () => {
      const response = await post(newBrowser(), 'signup', {
        token: 'unknown',
        email: 'ann@example.com',
        password: PASSWORD,
      }).expect(400);
      expect(response.body.code).toBe('invalid_invitation');
      expect(response.headers['set-cookie']).toBeUndefined();
    });

    it('gives the same answer for a registered and an uninvited email', async () => {
      await signUp('ann@example.com');
      const registered = await post(newBrowser(), 'signup', {
        token: await invite(),
        email: 'ann@example.com',
        password: PASSWORD,
      }).expect(400);
      const uninvited = await post(newBrowser(), 'signup', {
        token: await invite('bob@example.com'),
        email: 'eve@example.com',
        password: PASSWORD,
      }).expect(400);

      expect(registered.body.code).toBe('email_not_accepted');
      expect(uninvited.body).toEqual(registered.body);
    });

    it('refuses a short password', async () => {
      const response = await post(newBrowser(), 'signup', {
        token: await invite(),
        email: 'ann@example.com',
        password: 'too short',
      }).expect(400);
      expect(response.body.fields).toHaveProperty('password');
    });
  });

  describe('POST login', () => {
    it('logs the user in', async () => {
      await signUp('ann@example.com');
      const browser = newBrowser();
      const response = await post(browser, 'login', {
        email: 'ANN@example.com',
        password: PASSWORD,
      }).expect(200);

      expect(response.body.email).toBe('ann@example.com');
      await browser.get('/api/auth/me').expect(200, response.body);
    });

    it('gives the same answer for a wrong password and an unknown email', async () => {
      await signUp('ann@example.com');
      const wrong = await post(newBrowser(), 'login', {
        email: 'ann@example.com',
        password: 'wrong',
      }).expect(401);
      const unknown = await post(newBrowser(), 'login', {
        email: 'eve@example.com',
        password: PASSWORD,
      }).expect(401);

      expect(wrong.body.code).toBe('invalid_credentials');
      expect(unknown.body).toEqual(wrong.body);
    });

    it('replaces the session', async () => {
      const browser = await signUp('ann@example.com');
      const before = await browser.get('/api/auth/me').expect(200);
      const after = await post(browser, 'login', {
        email: 'ann@example.com',
        password: PASSWORD,
      }).expect(200);

      expect(sessionCookie(after)).not.toBe(sessionCookie(before));
      await newBrowser()
        .get('/api/auth/me')
        .set('Cookie', sessionCookie(before))
        .expect(401);
    });

    it('makes the user wait after several failures', async () => {
      const credentials = { email: 'guess@example.com', password: 'wrong' };
      for (let i = 0; i < 4; i += 1) {
        await post(newBrowser(), 'login', credentials).expect(401);
      }
      const response = await post(newBrowser(), 'login', credentials);
      expect(response.status).toBe(429);
      expect(response.headers['retry-after']).toBe('1');
    });
  });

  describe('POST logout', () => {
    it('ends the session, not only the cookie', async () => {
      const browser = await signUp('ann@example.com');
      const cookie = sessionCookie(await browser.get('/api/auth/me'));

      const response = await post(browser, 'logout').expect(204);

      expect(response.headers['set-cookie']?.[0]).toMatch(/^session=;/);
      await browser.get('/api/auth/me').expect(401);
      await newBrowser().get('/api/auth/me').set('Cookie', cookie).expect(401);
    });

    it('works without a session', async () => {
      await post(newBrowser(), 'logout').expect(204);
    });
  });

  describe('POST change-password', () => {
    const change = { currentPassword: PASSWORD, newPassword: NEW_PASSWORD };

    it('logs the user out everywhere, except in this browser', async () => {
      const laptop = await signUp('ann@example.com');
      const phone = newBrowser();
      const login = { email: 'ann@example.com', password: PASSWORD };
      await post(phone, 'login', login).expect(200);
      const before = sessionCookie(await laptop.get('/api/auth/me'));

      const response = await post(laptop, 'change-password', change);

      expect(response.status).toBe(204);
      expect(sessionCookie(response)).not.toBe(before);
      await laptop.get('/api/auth/me').expect(200);
      await phone.get('/api/auth/me').expect(401);
      await post(phone, 'login', login).expect(401);
      await post(phone, 'login', { ...login, password: NEW_PASSWORD }).expect(
        200,
      );
    });

    it('refuses a wrong current password, and keeps the session', async () => {
      const browser = await signUp('ann@example.com');
      const response = await post(browser, 'change-password', {
        ...change,
        currentPassword: 'wrong',
      }).expect(400);
      expect(response.body.code).toBe('wrong_password');
      await browser.get('/api/auth/me').expect(200);
    });

    it('requires a login', async () => {
      await post(newBrowser(), 'change-password', change).expect(401);
    });
  });

  describe('GET me', () => {
    it('requires a login', async () => {
      await newBrowser().get('/api/auth/me').expect(401);
    });

    it('refuses the session of a deleted account', async () => {
      const browser = await signUp('ann@example.com');
      await testApp!.app.get(DataSource).query('DELETE FROM "user"');
      await browser.get('/api/auth/me').expect(401);
    });
  });
});
