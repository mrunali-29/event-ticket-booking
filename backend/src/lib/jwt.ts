import jwt from 'jsonwebtoken';
import type { Role } from '../generated/prisma/client';

const TOKEN_TTL = '1h';
const ALGORITHM = 'HS256';

export interface AuthClaims {
  userId: string;
  role: Role;
}

function secret(): string {
  const value = process.env.JWT_SECRET;
  if (!value) throw new Error('JWT_SECRET is not set');
  return value;
}

export function signToken(user: { id: string; role: Role }): string {
  return jwt.sign({ role: user.role }, secret(), {
    subject: user.id,
    expiresIn: TOKEN_TTL,
    algorithm: ALGORITHM,
  });
}

/** Returns the claims, or null if the token is malformed, wrongly signed or expired. */
export function verifyToken(token: string): AuthClaims | null {
  try {
    // Pin the algorithm so a token can't choose a weaker one (e.g. "none").
    const payload = jwt.verify(token, secret(), { algorithms: [ALGORITHM] });
    if (typeof payload === 'string' || !payload.sub) return null;
    return { userId: payload.sub, role: payload.role as Role };
  } catch {
    return null;
  }
}
