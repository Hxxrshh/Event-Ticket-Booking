import type { AppConfig } from './config/config.js';
import type { AppDatabase } from './db/AppDatabase.js';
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
export function buildContainer(deps: ContainerDeps) {
  return { ...deps };
}

export type Container = ReturnType<typeof buildContainer>;
