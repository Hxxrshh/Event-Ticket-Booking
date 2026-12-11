import { createApp } from '../../src/app.js';
import { AppDatabase } from '../../src/db/AppDatabase.js';
import type { AppConfig } from '../../src/config/config.js';
import { FixedClock } from './FixedClock.js';

/** A fixed "now" used across tests so date rules are deterministic. */
export const TEST_NOW = new Date('2030-01-01T10:00:00.000Z');

export const testConfig: AppConfig = {
  port: 0,
  databasePath: ':memory:',
  jwtSecret: 'test-secret',
  jwtExpiresIn: '1h',
  corsOrigins: ['http://localhost:5173'],
  logRequests: false,
  // Minimum bcrypt cost keeps the suite fast; production uses 10+.
  bcryptRounds: 4,
};

/**
 * Builds a fully wired app on a fresh SQLite database, so every test
 * starts from an empty, isolated state.
 */
export function buildTestApp(overrides: Partial<AppConfig> = {}) {
  const db = new AppDatabase(':memory:');
  const clock = new FixedClock(TEST_NOW);
  const config = { ...testConfig, ...overrides };
  const { app, container } = createApp({ db, config, clock });
  return { app, db, clock, container };
}
