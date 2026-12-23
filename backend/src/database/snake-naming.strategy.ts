import {
  DefaultNamingStrategy,
  type NamingStrategyInterface,
  type Table,
} from 'typeorm';

function snakeCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1_$2')
    .replaceAll('.', '_')
    .toLowerCase();
}

/** Maps camelCase properties to snake_case tables and columns (TRD 4.1). */
export class SnakeNamingStrategy
  extends DefaultNamingStrategy
  implements NamingStrategyInterface
{
  override tableName(className: string, customName?: string): string {
    return customName || snakeCase(className);
  }

  override columnName(
    propertyName: string,
    customName: string | undefined,
    embeddedPrefixes: string[],
  ): string {
    const name = customName || snakeCase(propertyName);
    return [...embeddedPrefixes.map(snakeCase), name].join('_');
  }

  override relationName(propertyName: string): string {
    return snakeCase(propertyName);
  }

  override joinColumnName(
    relationName: string,
    referencedColumnName: string,
  ): string {
    return snakeCase(`${relationName}_${referencedColumnName}`);
  }

  override joinTableName(firstTable: string, secondTable: string): string {
    return snakeCase(`${firstTable}_${secondTable}`);
  }

  override joinTableColumnName(
    tableName: string,
    propertyName: string,
    columnName?: string,
  ): string {
    return snakeCase(`${tableName}_${columnName || propertyName}`);
  }

  // Constraints and indexes get the names PostgreSQL itself would choose,
  // instead of TypeORM's hashes, so that migrations can be written by hand.

  override primaryKeyName(table: Table | string): string {
    return `${this.getTableName(table)}_pkey`;
  }

  override foreignKeyName(table: Table | string, columns: string[]): string {
    return this.constraintName(table, columns, 'fkey');
  }

  override uniqueConstraintName(
    table: Table | string,
    columns: string[],
  ): string {
    return this.constraintName(table, columns, 'key');
  }

  /** The unique constraint of a one-to-one relation. */
  override relationConstraintName(
    table: Table | string,
    columns: string[],
  ): string {
    return this.constraintName(table, columns, 'key');
  }

  override indexName(table: Table | string, columns: string[]): string {
    return this.constraintName(table, columns, 'idx');
  }

  private constraintName(
    table: Table | string,
    columns: string[],
    suffix: string,
  ): string {
    return [this.getTableName(table), ...columns, suffix].join('_');
  }
}
