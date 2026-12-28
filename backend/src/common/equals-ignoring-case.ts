import { type FindOperator, Raw } from 'typeorm';

/** A query condition that can use the unique indexes on `lower(...)`. */
export function equalsIgnoringCase(value: string): FindOperator<string> {
  return Raw((column) => `lower(${column}) = lower(:value)`, { value });
}
