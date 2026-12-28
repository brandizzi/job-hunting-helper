import { BadRequestException, type ValidationError } from '@nestjs/common';

/** The messages of each invalid field, such as `links.0.url`. */
export type FieldErrors = Record<string, string[]>;

/** The request has invalid fields. */
export class InvalidFieldsException extends BadRequestException {
  readonly fields: FieldErrors;

  constructor(errors: ValidationError[]) {
    super('Some fields are invalid');
    this.fields = fieldErrors(errors);
  }
}

function fieldErrors(errors: ValidationError[], prefix = ''): FieldErrors {
  const fields: FieldErrors = {};
  for (const { property, constraints, children } of errors) {
    const path = prefix + property;
    if (constraints) {
      fields[path] = Object.values(constraints);
    }
    Object.assign(fields, fieldErrors(children ?? [], `${path}.`));
  }
  return fields;
}
