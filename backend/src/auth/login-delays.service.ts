import { Injectable } from '@nestjs/common';
import { addressGroup } from '../common/address-group.ts';
import { ProgressiveDelay } from '../common/progressive-delay.ts';
import { FailedGuessError, TooManyAttemptsError } from './auth.errors.ts';

export interface LoginSource {
  email: string;
  /** The IP address the attempt comes from. */
  address: string;
}

/** Slows down password guessing, per account and per IP address (TRD 5.2). */
@Injectable()
export class LoginDelaysService {
  private readonly accounts = new ProgressiveDelay(3);
  /** Several people can share an address, so it has more free failures. */
  private readonly addresses = new ProgressiveDelay(20);

  /**
   * Runs `verify`, unless there is still time to wait. It must throw a
   * `FailedGuessError` when the password is wrong.
   */
  async run<T>(source: LoginSource, verify: () => Promise<T>): Promise<T> {
    // Unknown emails are counted too, so that delays do not reveal them.
    const account = source.email.trim().toLowerCase();
    const address = addressGroup(source.address);

    const waitMs = Math.max(
      this.accounts.remainingMs(account),
      this.addresses.remainingMs(address),
    );
    if (waitMs > 0) {
      throw new TooManyAttemptsError(Math.ceil(waitMs / 1000));
    }

    // Counted before verifying, so that simultaneous attempts are delayed too.
    this.accounts.addFailure(account);
    this.addresses.addFailure(address);
    try {
      const result = await verify();
      this.accounts.clear(account);
      // Earlier failures stay, or attackers could erase them by logging in to
      // their own account.
      this.addresses.undoFailure(address);
      return result;
    } catch (error) {
      if (!(error instanceof FailedGuessError)) {
        // Not a wrong guess, but a problem such as a lost connection.
        this.accounts.undoFailure(account);
        this.addresses.undoFailure(address);
      }
      throw error;
    }
  }
}
