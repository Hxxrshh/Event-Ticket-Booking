import { ConflictError, UnauthorizedError } from '../../shared/errors.js';
import { toPublicUser, type PublicUser } from '../users/User.js';
import type { UserRepository } from '../users/UserRepository.js';
import type { LoginInput, RegisterInput } from './authSchemas.js';
import type { PasswordHasher } from './PasswordHasher.js';
import type { TokenService } from './TokenService.js';

export interface AuthResult {
  token: string;
  user: PublicUser;
}

const INVALID_CREDENTIALS = 'Invalid email or password';

/** Use cases for registering, logging in and bootstrapping the admin account. */
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly hasher: PasswordHasher,
    private readonly tokens: TokenService,
  ) {}

  /** Self-service sign-up. Always creates a regular `user`, never an admin. */
  async register(input: RegisterInput): Promise<AuthResult> {
    if (this.users.findByEmail(input.email)) {
      throw new ConflictError('This email is already registered');
    }
    const passwordHash = await this.hasher.hash(input.password);
    const user = this.users.create({ name: input.name, email: input.email, passwordHash, role: 'user' });
    return this.authResultFor(user);
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = this.users.findByEmail(input.email);
    // Same message whether the email or the password is wrong, so the API
    // does not reveal which emails are registered.
    if (!user || !(await this.hasher.verify(input.password, user.passwordHash))) {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }
    return this.authResultFor(user);
  }

  /**
   * Creates the admin account, or promotes an existing user and resets their password.
   * Used by the seed script and at start-up; safe to run repeatedly.
   */
  async ensureAdmin(input: RegisterInput): Promise<PublicUser> {
    const email = input.email.trim().toLowerCase();
    const passwordHash = await this.hasher.hash(input.password);
    const existing = this.users.findByEmail(email);
    const admin = existing
      ? this.users.update(existing.id, { role: 'admin', passwordHash })
      : this.users.create({ name: input.name, email, passwordHash, role: 'admin' });
    return toPublicUser(admin);
  }

  private authResultFor(user: Parameters<typeof toPublicUser>[0]): AuthResult {
    return {
      token: this.tokens.issue({ sub: user.id, role: user.role }),
      user: toPublicUser(user),
    };
  }
}
