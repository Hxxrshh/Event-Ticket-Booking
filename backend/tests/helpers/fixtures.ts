import { TEST_NOW } from './testApp.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** ISO timestamp `days` after the fixed test "now" (negative = in the past). */
export const daysFromNow = (days: number) => new Date(TEST_NOW.getTime() + days * DAY_MS).toISOString();

let counter = 0;

/** A valid create-event payload; override any field per test. */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  counter += 1;
  return {
    code: `EVT-${counter}`,
    name: `Sample Event ${counter}`,
    venue: 'City Arena',
    category: 'concert',
    startsAt: daysFromNow(10),
    price: 49.99,
    seatsAvailable: 100,
    ...overrides,
  };
}
