import { parseArgs } from 'node:util';
import { isEmail } from 'class-validator';

export const USAGE = `Usage: node backend/dist/cli.js <command>

Commands:
  create-invitation [--email <email>]
      Create an invitation and print its link. With an email, the account
      must be created with it.`;

export interface CreateInvitationCommand {
  name: 'create-invitation';
  email?: string;
}

/** The command cannot be understood. The message is for the operator. */
export class UsageError extends Error {}

export function parseCommand(args: string[]): CreateInvitationCommand {
  const { positionals, email } = parse(args);
  const [name, ...others] = positionals;
  if (name === undefined) {
    throw new UsageError('Missing command');
  }
  if (name !== 'create-invitation') {
    throw new UsageError(`Unknown command: ${name}`);
  }
  if (others.length > 0) {
    throw new UsageError(`Unexpected argument: ${others[0]}`);
  }
  if (email !== undefined && !isEmail(email)) {
    throw new UsageError(`Invalid email: ${email}`);
  }
  return { name, email };
}

function parse(args: string[]): { positionals: string[]; email?: string } {
  try {
    const { positionals, values } = parseArgs({
      args,
      allowPositionals: true,
      options: { email: { type: 'string' } },
    });
    return { positionals, email: values.email };
  } catch (error) {
    // Such as an unknown option, or an option without its value.
    throw new UsageError((error as Error).message);
  }
}
