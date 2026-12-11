/**
 * Domain/application errors. Services throw these; the HTTP error handler
 * maps each one to a status code and a consistent JSON body:
 * `{ error: string, code: string, details?: unknown }`.
 */
export abstract class AppError extends Error {
  abstract readonly status: number;
  abstract readonly code: string;

  constructor(
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends AppError {
  readonly status = 400;
  readonly code = 'VALIDATION_ERROR';
}

export class UnauthorizedError extends AppError {
  readonly status = 401;
  readonly code = 'UNAUTHORIZED';
}

export class ForbiddenError extends AppError {
  readonly status = 403;
  readonly code = 'FORBIDDEN';
}

export class NotFoundError extends AppError {
  readonly status = 404;
  readonly code = 'NOT_FOUND';
}

export class ConflictError extends AppError {
  readonly status = 409;
  readonly code = 'CONFLICT';
}

/** A well-formed request that breaks a business rule (sold out, event already started, ...). */
export class BusinessRuleError extends AppError {
  readonly status = 422;
  readonly code = 'BUSINESS_RULE_VIOLATION';
}
