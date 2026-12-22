import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { validateEnvironment } from '../config/environment.ts';
import { databaseOptions } from './database-options.ts';

/** Used by the TypeORM command line to run migrations. */
export default new DataSource(
  databaseOptions(validateEnvironment(process.env).DATABASE_URL),
);
