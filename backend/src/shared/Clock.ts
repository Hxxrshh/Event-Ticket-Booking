/**
 * Abstraction over "the current time".
 * Business rules such as "no booking for past events" depend on it, so it is
 * injected rather than read from `new Date()` directly. That keeps those rules testable.
 */
export interface Clock {
  now(): Date;
}

export class SystemClock implements Clock {
  now(): Date {
    return new Date();
  }
}
