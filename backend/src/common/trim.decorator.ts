import { Transform } from 'class-transformer';

/** Removes the spaces around a text field before it is validated. */
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
