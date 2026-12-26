/**
 * A failure the user can cause, such as asking for a missing record. Services
 * throw these, and know nothing about HTTP. The code is stable, so the UI can
 * rely on it.
 */
export abstract class AppError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

/** The record does not exist or belongs to someone else; never say which. */
export class NotFoundError extends AppError {
  readonly code = 'not_found';

  constructor() {
    super('Not found');
  }
}
