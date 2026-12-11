import { HttpError } from '../errors';
import type { RegisterInput } from '../services/auth.service';

// Pragmatic shape check (something@something.tld), not full RFC 5322.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;

/** Validates an untrusted request body; throws HttpError(400) on the first problem. */
export function parseRegisterInput(body: unknown): RegisterInput {
  const { name, email, password } = (body ?? {}) as Record<string, unknown>;

  if (typeof name !== 'string' || name.trim() === '') {
    throw new HttpError(400, 'Name is required');
  }
  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'A valid email is required');
  }
  if (typeof password !== 'string' || password.length < MIN_PASSWORD_LENGTH) {
    throw new HttpError(400, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`);
  }

  return { name: name.trim(), email, password };
}
