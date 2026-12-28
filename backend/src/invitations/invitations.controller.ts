import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CurrentUserId } from '../auth/current-user-id.decorator.ts';
import { Public } from '../auth/public.decorator.ts';
import { recordId } from '../common/record-id.pipe.ts';
import type { Environment } from '../config/environment.ts';
import {
  CheckInvitationDto,
  InvitationCreatedDto,
  CreateInvitationDto,
  InvitationDto,
  InvitationCheckedDto,
} from './invitations.dto.ts';
import { InvitationsService } from './invitations.service.ts';
import { signUpLink } from './sign-up-link.ts';

@Controller('invitations')
export class InvitationsController {
  constructor(
    private readonly invitations: InvitationsService,
    private readonly config: ConfigService<Environment, true>,
  ) {}

  /** The user's invitations that can still be used. */
  @Get()
  async list(@CurrentUserId() userId: string): Promise<InvitationDto[]> {
    const pending = await this.invitations.listPending(userId);
    return pending.map((invitation) => new InvitationDto(invitation));
  }

  @Post()
  async create(
    @Body() { email }: CreateInvitationDto,
    @CurrentUserId() userId: string,
  ): Promise<InvitationCreatedDto> {
    const { invitation, token } = await this.invitations.create({
      createdById: userId,
      email,
    });
    const appUrl = this.config.get('APP_URL', { infer: true });
    return new InvitationCreatedDto(invitation, signUpLink(appUrl, token));
  }

  @Delete(':id')
  @HttpCode(204)
  async revoke(
    @Param('id', recordId) id: string,
    @CurrentUserId() userId: string,
  ): Promise<void> {
    await this.invitations.revoke(userId, id);
  }

  /**
   * Lets the sign-up page check its link. The token is in the body, not in
   * the address, to stay out of access logs.
   */
  @Public()
  @Post('check')
  @HttpCode(200)
  async check(
    @Body() { token }: CheckInvitationDto,
  ): Promise<InvitationCheckedDto> {
    return new InvitationCheckedDto(await this.invitations.check(token));
  }
}
