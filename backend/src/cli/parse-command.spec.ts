import { parseCommand, UsageError } from './parse-command.ts';

describe('parseCommand', () => {
  it('accepts create-invitation, with or without an email', () => {
    expect(parseCommand(['create-invitation'])).toEqual({
      name: 'create-invitation',
      email: undefined,
    });
    expect(
      parseCommand(['create-invitation', '--email', 'ann@example.com']),
    ).toEqual({ name: 'create-invitation', email: 'ann@example.com' });
  });

  it.each([
    ['no command', [], 'Missing command'],
    ['an unknown command', ['invite'], 'Unknown command: invite'],
    [
      // Ignoring it would create an invitation open to any email.
      'an email without its option',
      ['create-invitation', 'ann@example.com'],
      'Unexpected argument: ann@example.com',
    ],
    [
      'an invalid email',
      ['create-invitation', '--email', 'ann'],
      'Invalid email: ann',
    ],
    ['an empty email', ['create-invitation', '--email='], 'Invalid email'],
    ['a missing email', ['create-invitation', '--email'], '--email'],
    ['an unknown option', ['create-invitation', '--mail=a'], '--mail'],
  ])('refuses %s', (_, args, message) => {
    expect(() => parseCommand(args)).toThrow(UsageError);
    expect(() => parseCommand(args)).toThrow(message);
  });
});
