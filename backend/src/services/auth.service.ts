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

  async login({ email, password }: LoginInput): Promise<{ token: string }> {
    const invalid = new HttpError(401, 'Invalid email or password');
    if (typeof email !== 'string' || typeof password !== 'string') throw invalid;

    const user = await userRepository.findByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw invalid;

    return { token: signToken(user) };
  },

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    // A valid token for a user that no longer exists is still unauthenticated.
    if (!user) throw new HttpError(401, 'Invalid or expired token');
    return toPublicUser(user);
  },
};
