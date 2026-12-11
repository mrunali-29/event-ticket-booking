import bcrypt from 'bcryptjs';
import { HttpError } from '../errors';
import type { User } from '../generated/prisma/client';
import { signToken } from '../lib/jwt';
import { userRepository } from '../repositories/user.repository';

const BCRYPT_ROUNDS = 10;

export type PublicUser = Omit<User, 'passwordHash'>;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

/** Never expose the password hash outside the service layer. */
export function toPublicUser({ passwordHash: _hash, ...user }: User): PublicUser {
  return user;
}

export const authService = {
  async register({ name, email, password }: RegisterInput): Promise<PublicUser> {
    if (await userRepository.findByEmail(email)) {
      throw new HttpError(409, 'Email is already registered');
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = await userRepository.create({ name, email, passwordHash });
    return toPublicUser(user);
  },

  async login({ email }: LoginInput): Promise<{ token: string }> {
    const user = await userRepository.findByEmail(email);
    return { token: signToken(user!) };
  },
};
