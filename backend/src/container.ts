import type { AppConfig } from './config/config.js';
import type { AppDatabase } from './db/AppDatabase.js';
import { authenticate } from './http/middleware/authenticate.js';
import { AuthService } from './modules/auth/AuthService.js';
import { SqliteBookingRepository } from './modules/bookings/BookingRepository.js';
import { BookingService } from './modules/bookings/BookingService.js';
import { BcryptPasswordHasher } from './modules/auth/PasswordHasher.js';
import { JwtTokenService } from './modules/auth/TokenService.js';
import { SqliteEventRepository } from './modules/events/EventRepository.js';
import { EventService } from './modules/events/EventService.js';
import { SqliteUserRepository } from './modules/users/UserRepository.js';
import type { Clock } from './shared/Clock.js';

export interface ContainerDeps {
  db: AppDatabase;
  config: AppConfig;
  clock: Clock;
}

/**
 * Composition root: the only place that knows which concrete classes
 * implement each abstraction. Everything else depends on interfaces
 * (Dependency Inversion), which is what lets tests swap pieces out.
 */
export function buildContainer({ db, config, clock }: ContainerDeps) {
  const userRepository = new SqliteUserRepository(db);
  const eventRepository = new SqliteEventRepository(db);
  const bookingRepository = new SqliteBookingRepository(db);

  const passwordHasher = new BcryptPasswordHasher(config.bcryptRounds);
  const tokenService = new JwtTokenService(config.jwtSecret, config.jwtExpiresIn);

  const authService = new AuthService(userRepository, passwordHasher, tokenService);
  const eventService = new EventService(eventRepository, clock);
  const bookingService = new BookingService(db, eventRepository, bookingRepository, clock);

  const requireAuth = authenticate(tokenService, userRepository);

  return {
    db,
    config,
    clock,
    userRepository,
    eventRepository,
    tokenService,
    authService,
    eventService,
    bookingService,
    requireAuth,
  };
}

export type Container = ReturnType<typeof buildContainer>;
