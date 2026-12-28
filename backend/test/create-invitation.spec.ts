import { createInvitation } from '../src/cli/create-invitation.ts';
import { newBrowser, PASSWORD, post } from './api-client.ts';
import { APP_URL, startTestApp, type TestApp } from './test-app.ts';

describe('create-invitation command', () => {
  let testApp: TestApp;

  beforeAll(async () => {
    testApp = await startTestApp();
  });

  afterAll(async () => {
    await testApp?.stop();
  });

  function signUp(link: string, email: string) {
    return post(newBrowser(testApp), '/api/auth/signup', {
      token: link.split('#token=')[1],
      email,
      password: PASSWORD,
    });
  }

  it('lets the first user sign up', async () => {
    const { link } = await createInvitation(testApp.app);
    expect(link).toMatch(`${APP_URL}/signup#token=`);
    await signUp(link, 'first@example.com').expect(201);
  });

  it('can require an email', async () => {
    const { link } = await createInvitation(testApp.app, 'ann@example.com');
    await signUp(link, 'bob@example.com').expect(400);
    await signUp(link, 'ann@example.com').expect(201);
  });
});
