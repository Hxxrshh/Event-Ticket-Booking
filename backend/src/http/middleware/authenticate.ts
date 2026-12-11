import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthorizedError } from '../../shared/errors.js';
import type { TokenService } from '../../modules/auth/TokenService.js';
import type { Role } from '../../modules/users/User.js';
import type { UserRepository } from '../../modules/users/UserRepository.js';

/** The authenticated principal attached to `req.user`. */
export interface AuthUser {
  id: string;
  role: Role;
}

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

/**
 * Verifies the `Authorization: Bearer <jwt>` header. The role comes from the
 * database rather than the token, so a demoted or deleted user loses access
 * immediately.
 */
export function authenticate(tokens: TokenService, users: UserRepository): RequestHandler {
  return (req, _res, next) => {
    const [scheme, token] = (req.headers.authorization ?? '').split(' ');
    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedError('Missing or malformed Authorization header');
    }
    const claims = tokens.verify(token);
    const user = users.findById(claims.sub);
    if (!user) {
      throw new UnauthorizedError('Invalid or expired token');
    }
    req.user = { id: user.id, role: user.role };
    next();
  };
}

/** Allows the request through only if the authenticated user has `role`. */
export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    if (req.user?.role !== role) {
      throw new ForbiddenError(`This action requires the ${role} role`);
    }
    next();
  };
}

/** Narrowing helper for handlers mounted behind `authenticate`. */
export function currentUser(req: { user?: AuthUser }): AuthUser {
  if (!req.user) throw new UnauthorizedError('Authentication required');
  return req.user;
}
