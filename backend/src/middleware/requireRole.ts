import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors';
import type { Role } from '../generated/prisma/client';
import { currentAuth } from './authenticate';

/** Use after `authenticate`: lets only the given role through, otherwise 403. */
export function requireRole(role: Role) {
  return (_req: Request, res: Response, next: NextFunction): void => {
    if (currentAuth(res).role !== role) {
      // ADMIN -> "Admin access required"
      throw new HttpError(403, `${role[0]}${role.slice(1).toLowerCase()} access required`);
    }
    next();
  };
}
