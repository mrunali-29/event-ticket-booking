import { execSync } from 'child_process';
import path from 'path';
import { useTestDatabase } from './testEnv';

/** Runs once before the whole suite: bring the test database schema up to date. */
export default function globalSetup(): void {
  useTestDatabase();

  execSync('npx prisma migrate deploy', {
    cwd: path.resolve(__dirname, '../..'),
    env: process.env,
    stdio: 'pipe',
  });
}
