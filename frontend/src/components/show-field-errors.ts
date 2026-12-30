import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError } from '@/api/client';

/** Shows the errors found by the backend next to the fields of the form. */
export function showFieldErrors<Values extends FieldValues>(
  error: unknown,
  values: Values,
  setError: UseFormSetError<Values>,
): void {
  if (!(error instanceof ApiError)) {
    return;
  }
  // Only the form's own fields: React Hook Form would never clear the others.
  for (const field of Object.keys(values)) {
    const messages = error.fields[field];
    if (messages) {
      setError(field as Path<Values>, { message: messages.join('. ') });
    }
  }
}
