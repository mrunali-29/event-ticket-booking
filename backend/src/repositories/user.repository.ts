import { prisma } from '../lib/prisma';
import type { User } from '../generated/prisma/client';

export type NewUser = Pick<User, 'name' | 'email' | 'passwordHash'>;

export const userRepository = {
  create(data: NewUser): Promise<User> {
    return prisma.user.create({ data });
  },
};
