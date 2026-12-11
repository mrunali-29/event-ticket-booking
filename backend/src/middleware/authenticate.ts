import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors';
import { AuthClaims, verifyToken } from '../lib/jwt';

/**
 * Requires "Authorization: Bearer <jwt>" and stores the claims in res.locals.auth.
 * res.locals (not a global Request augmentation) keeps the typing local and
 * visible to ts-jest without extra declaration-file setup.
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    throw new HttpError(401, 'Authentication required');
  }

  const claims = verifyToken(header.slice('Bearer '.length).trim());
  if (!claims) {
    throw new HttpError(401, 'Invalid or expired token');
  }

  res.locals.auth = claims;
  next();
}

/** The authenticated user's claims; only valid after `authenticate` ran. */
export function currentAuth(res: Response): AuthClaims {
  return res.locals.auth as AuthClaims;
}
