import { prisma } from '../lib/prisma';
import type { User } from '../generated/prisma/client';

export type NewUser = Pick<User, 'name' | 'email' | 'passwordHash'>;

export const userRepository = {
  create(data: NewUser): Promise<User> {
    return prisma.user.create({ data });
  },

  findByEmail(email: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { email } });
  },

  findById(id: string): Promise<User | null> {
    return prisma.user.findUnique({ where: { id } });
  },
};
