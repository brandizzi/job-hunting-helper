import process from 'node:process';
import unit from './jest.config.js';

export default {
  ...unit,
  roots: ['<rootDir>/test'],
  // With TEST_DATABASE_URL, all test files share one database.
  maxWorkers: process.env.TEST_DATABASE_URL ? 1 : '50%',
  // Starting the PostgreSQL container can take a while the first time.
  testTimeout: 120_000,
};
