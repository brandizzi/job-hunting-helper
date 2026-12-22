import unit from './jest.config.js';

export default {
  ...unit,
  roots: ['<rootDir>/test'],
  // Starting the PostgreSQL container can take a while the first time.
  testTimeout: 120_000,
};
