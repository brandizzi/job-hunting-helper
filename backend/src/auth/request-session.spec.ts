import type { Request } from 'express';
import { endSession, startSession } from './request-session.ts';

type Done = (error?: unknown) => void;

/** Imitates `express-session`, which replaces the session of the request. */
function fakeRequest(failing?: 'regenerate' | 'save' | 'destroy') {
  const calls: string[] = [];
  const finish = (name: string, done: Done) => {
    calls.push(name);
    done(name === failing ? new Error(name) : undefined);
  };
  const request = { session: newSession() };
  function newSession(): object {
    return {
      regenerate: (done: Done) => {
        request.session = newSession();
        finish('regenerate', done);
      },
      save: (done: Done) => finish('save', done),
      destroy: (done: Done) => finish('destroy', done),
    };
  }
  return { request: request as unknown as Request, calls };
}

describe('startSession', () => {
  it('puts the user in a new session, and saves it', async () => {
    const { request, calls } = fakeRequest();
    const before = request.session;

    await startSession(request, 'ann');

    expect(request.session).not.toBe(before);
    expect(request.session.userId).toBe('ann');
    expect(calls).toEqual(['regenerate', 'save']);
  });

  it.each(['regenerate', 'save'] as const)(
    'reports a failure of %s',
    async (step) => {
      const { request } = fakeRequest(step);
      await expect(startSession(request, 'ann')).rejects.toThrow(step);
    },
  );
});

describe('endSession', () => {
  it('deletes the session, and reports a failure', async () => {
    const { request, calls } = fakeRequest();
    await endSession(request);
    expect(calls).toEqual(['destroy']);

    const failing = fakeRequest('destroy');
    await expect(endSession(failing.request)).rejects.toThrow('destroy');
  });
});
