import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { errorResponse } from './error-response.ts';

/** Turns every error into a response, and logs the unexpected ones. */
@Catch()
export class ErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(ErrorFilter.name);

  catch(error: unknown, host: ArgumentsHost): void {
    const { status, headers, body } = errorResponse(error);
    if (status >= 500) {
      // Only the stack: other properties can include the values of a query.
      this.logger.error(error instanceof Error ? error.stack : 'Unknown error');
    }
    const response = host.switchToHttp().getResponse<Response>();
    response.status(status).set(headers).json(body);
  }
}
