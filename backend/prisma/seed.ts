import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { adminFromEnv, seedAdmin } from '../src/seed/seedAdmin';

async function main(): Promise<void> {
  const admin = adminFromEnv(process.env);
  await seedAdmin(admin);
  console.log(`Admin user ready: ${admin.email}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
