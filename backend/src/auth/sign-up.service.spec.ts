import type { Repository } from 'typeorm';
import type { Invitation } from '../invitations/invitation.entity.ts';
import { InvalidInvitationError } from '../invitations/invitation.errors.ts';
import type { InvitationsService } from '../invitations/invitations.service.ts';
import type { User } from '../users/user.entity.ts';
import { EmailNotAcceptedError } from './auth.errors.ts';
import { SignUpService } from './sign-up.service.ts';

/** Creating the account is tested with PostgreSQL. */
describe('SignUpService', () => {
  let transactions: number;

  beforeEach(() => {
    transactions = 0;
  });

  function serviceWith(check: () => Promise<Invitation>): SignUpService {
    const users = {
      manager: {
        transaction: async () => {
          transactions += 1;
        },
      },
    };
    return new SignUpService(
      users as unknown as Repository<User>,
      { check } as unknown as InvitationsService,
    );
  }

  function signUp(service: SignUpService, email: string) {
    return service.signUp({ token: 'token', email, password: 'a password' });
  }

  it('writes nothing when the invitation is invalid', async () => {
    const service = serviceWith(async () => {
      throw new InvalidInvitationError();
    });

    await expect(signUp(service, 'ann@example.com')).rejects.toThrow(
      InvalidInvitationError,
    );
    expect(transactions).toBe(0);
  });

  it('writes nothing when the email is not the invited one', async () => {
    const service = serviceWith(
      async () => ({ id: 'id', email: 'ann@example.com' }) as Invitation,
    );

    await expect(signUp(service, 'bob@example.com')).rejects.toThrow(
      EmailNotAcceptedError,
    );
    expect(transactions).toBe(0);
  });
});
