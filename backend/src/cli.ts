import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { createInvitation } from './cli/create-invitation.ts';
import { parseCommand, USAGE, UsageError } from './cli/parse-command.ts';

/** Commands for whoever operates the installation. */
async function run(args: string[]): Promise<void> {
  const { email } = parseCommand(args);
  // Imported only now, so that a wrong command needs no configuration.
  const { AppModule } = await import('./app.module.ts');
  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });
  try {
    const { link, expiresAt } = await createInvitation(app, email);
    // Only the link goes to the standard output, so that scripts can use it.
    console.error(
      `Single-use invitation, valid until ${expiresAt.toISOString()}.\n` +
        'Copy the link now: it cannot be shown again.\n',
    );
    console.log(link);
  } finally {
    await app.close();
  }
}

try {
  await run(process.argv.slice(2));
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  const usage = error instanceof UsageError ? `\n\n${USAGE}` : '';
  console.error(`Error: ${message}${usage}`);
  process.exitCode = 1;
}
