import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';
import { AppError, NotFoundError } from '../../shared/errors.js';

/** Turns any request that reached the end of the router into a 404. */
export const notFoundHandler: RequestHandler = (req, _res, next) => {
  next(new NotFoundError(`Route ${req.method} ${req.path} not found`));
};

/** Body-parser marks malformed JSON with this `type`. */
function isMalformedJson(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { type?: string }).type === 'entity.parse.failed'
  );
}

/**
 * Single place where errors become HTTP responses, so controllers never
 * build error payloads by hand.
 */
export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof AppError) {
    res.status(error.status).json({ error: error.message, code: error.code, details: error.details });
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json({
      error: error.issues.map((issue) => issue.message).join('; '),
      code: 'VALIDATION_ERROR',
      details: error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    });
    return;
  }
  if (isMalformedJson(error)) {
    res.status(400).json({ error: 'Malformed JSON body', code: 'BAD_JSON' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'Internal server error', code: 'INTERNAL' });
};
