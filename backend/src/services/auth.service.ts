import type { User } from '../generated/prisma/client';
import { userRepository } from '../repositories/user.repository';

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
    const user = await userRepository.create({ name, email, passwordHash: password });
    return toPublicUser(user);
  },
};
