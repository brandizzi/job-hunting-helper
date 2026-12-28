import { DataSource } from 'typeorm';
import {
  type Browser,
  newBrowser,
  PASSWORD,
  post,
  signUp,
} from './api-client.ts';
import { APP_URL, startTestApp, type TestApp } from './test-app.ts';

const PATH = '/api/invitations';
const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe(PATH, () => {
  let testApp: TestApp;
  let jane: Browser;
  let bob: Browser;

  beforeAll(async () => {
    testApp = await startTestApp();
  });

  beforeEach(async () => {
    await testApp.app
      .get(DataSource)
      .query('TRUNCATE "user", applicant, invitation, session');
    jane = await signUp(testApp, 'jane@example.com');
    bob = await signUp(testApp, 'bob@example.com');
  });

  afterAll(async () => {
    await testApp?.stop();
  });

  async function create(browser: Browser, body: object = {}) {
    const response = await post(browser, PATH, body).expect(201);
    const { id, link } = response.body as { id: string; link: string };
    return { id, link, token: link.split('#token=')[1] ?? '' };
  }

  function revoke(browser: Browser, id: string) {
    return browser.delete(`${PATH}/${id}`).set('Origin', APP_URL);
  }

  /** The check made by the sign-up page, without a login. */
  function check(token: string) {
    return post(newBrowser(testApp), `${PATH}/check`, { token });
  }

  it('gives a link that creates an account', async () => {
    const { link, token } = await create(jane, { email: 'ann@example.com' });
    expect(link).toBe(`${APP_URL}/signup#token=${token}`);
    await check(token).expect(200, { email: 'ann@example.com' });

    await post(newBrowser(testApp), '/api/auth/signup', {
      token,
      email: 'ann@example.com',
      password: PASSWORD,
    }).expect(201);

    const response = await check(token).expect(400);
    expect(response.body.code).toBe('invalid_invitation');
  });

  it('refuses an invalid email', async () => {
    const response = await post(jane, PATH, { email: 'ann' }).expect(400);
    expect(response.body.fields).toHaveProperty('email');
  });

  it("lists the user's own pending invitations, without their links", async () => {
    const { id } = await create(jane, { email: 'ann@example.com' });
    await create(bob);

    const response = await jane.get(PATH).expect(200);

    expect(response.body).toEqual([
      {
        id,
        email: 'ann@example.com',
        createdAt: expect.any(String),
        expiresAt: expect.any(String),
      },
    ]);
  });

  it('revokes an invitation', async () => {
    const { id, token } = await create(jane);
    await revoke(jane, id).expect(204);
    await check(token).expect(400);
    await jane.get(PATH).expect(200, []);
  });

  it("answers the same for another user's invitation and an unknown one", async () => {
    const { id, token } = await create(bob);

    const foreign = await revoke(jane, id).expect(404);
    const unknown = await revoke(jane, UNKNOWN_ID).expect(404);
    const invalid = await revoke(jane, 'not-an-id').expect(404);

    expect(foreign.body.code).toBe('not_found');
    expect(unknown.body).toEqual(foreign.body);
    expect(invalid.body).toEqual(foreign.body);
    await check(token).expect(200);
  });

  it('requires a login, except to check a link', async () => {
    const { id } = await create(jane);
    const visitor = newBrowser(testApp);
    await visitor.get(PATH).expect(401);
    await post(visitor, PATH).expect(401);
    await revoke(visitor, id).expect(401);
  });
});
