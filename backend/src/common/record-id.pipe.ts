import { ParseUUIDPipe } from '@nestjs/common';
import { NotFoundError } from './errors.ts';

/** Reads a record's ID from the path. An invalid one matches no record. */
export const recordId = new ParseUUIDPipe({
  exceptionFactory: () => new NotFoundError(),
});
