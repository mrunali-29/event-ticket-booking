import { NextFunction, Request, Response } from 'express';
import { HttpError } from '../errors';

/** Failures of express.json() that are the client's fault, by the `type` it sets. */
const BODY_ERRORS: Record<string, { status: number; message: string }> = {
  'entity.parse.failed': { status: 400, message: 'Request body is not valid JSON' },
  'entity.too.large': { status: 413, message: 'Request body is too large' },
};

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  const bodyError = BODY_ERRORS[(err as { type?: string } | null)?.type ?? ''];
  if (bodyError) {
    res.status(bodyError.status).json({ message: bodyError.message });
    return;
  }

  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
}
