import jwt, { type SignOptions } from 'jsonwebtoken';
import { UnauthorizedError } from '../../shared/errors.js';
import type { Role } from '../users/User.js';

/** Claims carried inside an access token. `sub` is the user id. */
export interface TokenClaims {
  sub: string;
  role: Role;
}

/** Port for issuing and verifying stateless access tokens. */
export interface TokenService {
  issue(claims: TokenClaims): string;
  verify(token: string): TokenClaims;
}

export class JwtTokenService implements TokenService {
  constructor(
    private readonly secret: string,
    private readonly expiresIn: string,
  ) {}

  issue(claims: TokenClaims): string {
    return jwt.sign({ role: claims.role }, this.secret, {
      subject: claims.sub,
      expiresIn: this.expiresIn as SignOptions['expiresIn'],
    });
  }

  verify(token: string): TokenClaims {
    try {
      const payload = jwt.verify(token, this.secret) as jwt.JwtPayload;
      if (typeof payload.sub !== 'string' || (payload.role !== 'user' && payload.role !== 'admin')) {
        throw new Error('Malformed token claims');
      }
      return { sub: payload.sub, role: payload.role };
    } catch {
      throw new UnauthorizedError('Invalid or expired token');
    }
  }
}
