/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  // `npm run test:coverage` measures all our source, tested or not; the Prisma
  // client is generated code, so it is left out.
  collectCoverageFrom: ['src/**/*.ts', '!src/generated/**'],
  coverageReporters: ['text', 'html'],
  // Apply migrations to the test database once per run.
  globalSetup: '<rootDir>/tests/setup/globalSetup.ts',
  // Point DATABASE_URL at the test database before any app code loads.
  setupFiles: ['<rootDir>/tests/setup/testEnv.ts'],
  // Truncate all tables before each test; disconnect after each file.
  setupFilesAfterEnv: ['<rootDir>/tests/setup/resetDb.ts'],
};
