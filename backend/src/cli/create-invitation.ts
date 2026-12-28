import type { INestApplicationContext } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Environment } from '../config/environment.ts';
import { InvitationsService } from '../invitations/invitations.service.ts';
import { signUpLink } from '../invitations/sign-up-link.ts';

export interface OperatorInvitation {
  link: string;
  expiresAt: Date;
}

/** Creates an invitation with no inviting user (TRD 5.5). */
export async function createInvitation(
  app: INestApplicationContext,
  email?: string,
): Promise<OperatorInvitation> {
  const config = app.get<ConfigService<Environment, true>>(ConfigService);
  const { invitation, token } = await app
    .get(InvitationsService)
    .create({ createdById: null, email });
  return {
    link: signUpLink(config.get('APP_URL', { infer: true }), token),
    expiresAt: invitation.expiresAt,
  };
}
