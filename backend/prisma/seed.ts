import 'dotenv/config';
import { prisma } from '../src/lib/prisma';
import { adminFromEnv, seedAdmin } from '../src/seed/seedAdmin';
import { seedEvents } from '../src/seed/seedEvents';

async function main(): Promise<void> {
  const admin = adminFromEnv(process.env);
  await seedAdmin(admin);
  console.log(`Admin user ready: ${admin.email}`);
  console.log(`Demo events added: ${await seedEvents()}`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
