import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    // `npx prisma db seed` creates the admin user from ADMIN_* in .env, and demo events.
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // process.env (not env()) so `prisma generate` works without a database URL, e.g. on npm install.
    url: process.env.DATABASE_URL,
  },
});
