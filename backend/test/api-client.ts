import request from 'supertest';
import { InvitationsService } from '../src/invitations/invitations.service.ts';
import { APP_URL, type TestApp } from './test-app.ts';

export const PASSWORD = 'correct horse';

/** Keeps its cookies between requests. */
export type Browser = ReturnType<typeof request.agent>;

export function newBrowser({ app }: TestApp): Browser {
  return request.agent(app.getHttpServer());
}

/** Sends a request as the app's own pages do. */
export function post(browser: Browser, path: string, body: object = {}) {
  return browser.post(path).set('Origin', APP_URL).send(body);
}

/** Creates an operator's invitation, and returns its token. */
export async function invite(
  { app }: TestApp,
  email?: string,
): Promise<string> {
  const invitations = app.get(InvitationsService);
  const { token } = await invitations.create({ createdById: null, email });
  return token;
}

/** Creates an account, and returns a browser logged in to it. */
export async function signUp(
  testApp: TestApp,
  email: string,
): Promise<Browser> {
  const browser = newBrowser(testApp);
  const token = await invite(testApp);
  await post(browser, '/api/auth/signup', {
    token,
    email,
    password: PASSWORD,
  }).expect(201);
  return browser;
}
