import { config } from 'dotenv';
import path from 'path';

/**
 * Point DATABASE_URL at the test database.
 * Runs before any test module is imported, so the shared Prisma client
 * (src/lib/prisma.ts) only ever connects to the test database.
 */
export function useTestDatabase(): string {
  const { parsed } = config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

  const testUrl = process.env.TEST_DATABASE_URL;
  if (!testUrl) {
    throw new Error('TEST_DATABASE_URL is not set. Copy .env.example to .env.');
  }
  // Compare with the dev URL as written in .env: process.env.DATABASE_URL may
  // already point at the test DB if this ran earlier in the same process.
  if (testUrl === parsed?.DATABASE_URL) {
    throw new Error('TEST_DATABASE_URL must differ from DATABASE_URL: tests wipe their database.');
  }

  process.env.DATABASE_URL = testUrl;
  // Fixed secret so tests never depend on the developer's .env value.
  process.env.JWT_SECRET = 'test-jwt-secret';
  return testUrl;
}

useTestDatabase();
