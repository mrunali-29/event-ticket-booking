import { HttpError } from '../errors';
import type { User } from '../generated/prisma/client';
import { signToken } from '../lib/jwt';
import { hashPassword, verifyPassword } from '../lib/password';
import { userRepository } from '../repositories/user.repository';

export type PublicUser = Omit<User, 'passwordHash'>;

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** Raw from the request body: login checks the types itself and answers 401, not 400. */
export interface LoginInput {
  email: unknown;
  password: unknown;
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

    const passwordHash = await hashPassword(password);
    const user = await userRepository.create({ name, email, passwordHash });
    return toPublicUser(user);
  },

  async login({ email, password }: LoginInput): Promise<{ token: string }> {
    const invalid = new HttpError(401, 'Invalid email or password');
    if (typeof email !== 'string' || typeof password !== 'string') throw invalid;

    const user = await userRepository.findByEmail(email);
    if (!user || !(await verifyPassword(password, user.passwordHash))) throw invalid;

    return { token: signToken(user) };
  },

  async getCurrentUser(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    // A valid token for a user that no longer exists is still unauthenticated.
    if (!user) throw new HttpError(401, 'Invalid or expired token');
    return toPublicUser(user);
  },
};
