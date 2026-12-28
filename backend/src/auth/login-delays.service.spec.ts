import {
  InvalidCredentialsError,
  TooManyAttemptsError,
} from './auth.errors.ts';
import { LoginDelaysService } from './login-delays.service.ts';

const { jest } = import.meta;

describe('LoginDelaysService', () => {
  let delays: LoginDelaysService;
  let verifications: number;

  beforeEach(() => {
    jest.useFakeTimers();
    delays = new LoginDelaysService();
    verifications = 0;
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  /** Tells how an attempt ended. */
  async function attempt(
    email: string,
    address: string,
    failure?: Error,
  ): Promise<unknown> {
    return delays
      .run({ email, address }, async () => {
        verifications += 1;
        if (failure) {
          throw failure;
        }
        return 'logged in';
      })
      .catch((error: unknown) => error);
  }

  const succeed = (email: string, address: string) => attempt(email, address);
  const fail = (email: string, address: string) =>
    attempt(email, address, new InvalidCredentialsError());

  /** Fails once for each of many accounts, all from one address. */
  async function failFrom(address: string, times: number) {
    for (let i = 0; i < times; i += 1) {
      await fail(`user${i}@example.com`, address);
    }
  }

  it('refuses even a right password during the wait, without verifying', async () => {
    for (let i = 0; i < 5; i += 1) {
      await fail('ann@example.com', `192.0.2.${i}`);
      jest.advanceTimersByTime(i === 4 ? 0 : 1000);
    }
    verifications = 0;

    const result = await succeed('ann@example.com', '192.0.2.9');

    expect(result).toBeInstanceOf(TooManyAttemptsError);
    expect(result).toMatchObject({ secondsToWait: 2 });
    expect(verifications).toBe(0);

    jest.advanceTimersByTime(2000);
    expect(await succeed('ann@example.com', '192.0.2.9')).toBe('logged in');
  });

  it('does not make the wait longer for attempts during it', async () => {
    for (let i = 0; i < 10; i += 1) {
      await fail('ann@example.com', '192.0.2.1');
    }
    expect(verifications).toBe(4);
    jest.advanceTimersByTime(1000);
    expect(await succeed('ann@example.com', '192.0.2.1')).toBe('logged in');
  });

  it('delays simultaneous attempts', async () => {
    await Promise.all(
      Array.from({ length: 10 }, () => fail('ann@example.com', '192.0.2.1')),
    );
    expect(verifications).toBe(4);
  });

  it('counts an email once, however it is written', async () => {
    for (const email of ['ann@a.com', 'ANN@a.com', ' ann@a.com', 'Ann@a.com']) {
      await fail(email, '192.0.2.1');
    }
    expect(await succeed('ann@a.com', '192.0.2.1')).toBeInstanceOf(
      TooManyAttemptsError,
    );
  });

  it("forgets an account's failures after a login", async () => {
    for (let i = 0; i < 3; i += 1) {
      await fail('ann@example.com', '192.0.2.1');
    }
    await succeed('ann@example.com', '192.0.2.1');
    for (let i = 0; i < 3; i += 1) {
      await fail('ann@example.com', '192.0.2.1');
    }
    expect(await succeed('ann@example.com', '192.0.2.1')).toBe('logged in');
  });

  it('delays an address that fails for many accounts', async () => {
    await failFrom('2001:db8::1', 21);

    // Another address of the same connection.
    expect(await succeed('ann@example.com', '2001:db8::2')).toBeInstanceOf(
      TooManyAttemptsError,
    );
    expect(await succeed('ann@example.com', '192.0.2.1')).toBe('logged in');
  });

  it("keeps an address's failures after a login", async () => {
    await failFrom('192.0.2.1', 20);
    await succeed('eve@example.com', '192.0.2.1');
    await fail('ann@example.com', '192.0.2.1');

    expect(await succeed('eve@example.com', '192.0.2.1')).toBeInstanceOf(
      TooManyAttemptsError,
    );
  });

  it('does not count logins, or errors other than wrong credentials', async () => {
    const failure = new Error('connection lost');
    for (let i = 0; i < 30; i += 1) {
      await succeed(`user${i}@example.com`, '192.0.2.1');
      expect(await attempt('ann@example.com', '192.0.2.1', failure)).toBe(
        failure,
      );
    }
    expect(await succeed('ann@example.com', '192.0.2.1')).toBe('logged in');
  });
});
