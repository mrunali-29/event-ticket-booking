import bcrypt from 'bcryptjs';
import type { User } from '../generated/prisma/client';
import { userRepository } from '../repositories/user.repository';

const BCRYPT_ROUNDS = 10;

export type PublicUser = Omit<User, 'passwordHash'>;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** Never expose the password hash outside the service layer. */
export function toPublicUser({ passwordHash: _hash, ...user }: User): PublicUser {
  return user;
}

export const authService = {
  async register({ name, email, password }: RegisterInput): Promise<PublicUser> {
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await userRepository.create({ name, email, passwordHash });
    return toPublicUser(user);
  },
};
