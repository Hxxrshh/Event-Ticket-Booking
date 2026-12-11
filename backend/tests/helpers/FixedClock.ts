import type { Clock } from '../../src/shared/Clock.js';

/** A controllable clock so tests can move time forwards deterministically. */
export class FixedClock implements Clock {
  constructor(private current: Date) {}

  now(): Date {
    return new Date(this.current);
  }

  set(date: Date): void {
    this.current = new Date(date);
  }
}
