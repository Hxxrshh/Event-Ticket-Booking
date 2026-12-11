import { describe, expect, it } from 'vitest';
import { formatPrice, fromDateTimeLocal, toDateTimeLocal } from './format';

describe('formatPrice', () => {
  it('formats amounts as rupees with grouping', () => {
    expect(formatPrice(1499)).toMatch(/₹\s?1,499/);
  });

  it('shows zero as Free', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('datetime-local conversion', () => {
  it('round-trips an ISO instant through the input value format', () => {
    const iso = '2030-05-01T14:30:00.000Z';

    const local = toDateTimeLocal(iso);

    expect(local).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
    expect(fromDateTimeLocal(local)).toBe(iso);
  });
});
