import { hashPassword } from '../lib/password';
import { prisma } from '../lib/prisma';

export interface AdminInput {
  name: string;
  email: string;
  password: string;
}

/** Builds the admin from environment variables; ADMIN_NAME defaults to "Admin". */
export function adminFromEnv(env: Record<string, string | undefined>): AdminInput {
  const required = (key: string): string => {
    const value = env[key];
    if (!value) throw new Error(`${key} is required to seed the admin user`);
    return value;
  };

  return {
    name: env.ADMIN_NAME || 'Admin',
    email: required('ADMIN_EMAIL'),
    password: required('ADMIN_PASSWORD'),
  };
}

/**
 * Creates the admin if missing. Idempotent: an existing user with that email
 * keeps its password, so re-running the seed never resets it.
 */
export async function seedAdmin({ name, email, password }: AdminInput): Promise<void> {
  await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN' },
    create: { name, email, role: 'ADMIN', passwordHash: await hashPassword(password) },
  });
}
