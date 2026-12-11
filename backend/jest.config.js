/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  // Apply migrations to the test database once per run.
  globalSetup: '<rootDir>/tests/setup/globalSetup.ts',
  // Point DATABASE_URL at the test database before any app code loads.
  setupFiles: ['<rootDir>/tests/setup/testEnv.ts'],
  // Truncate all tables before each test; disconnect after each file.
  setupFilesAfterEnv: ['<rootDir>/tests/setup/resetDb.ts'],
};
