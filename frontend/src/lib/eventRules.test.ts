import { describe, expect, it } from 'vitest';
import { daysFromNow, makeBooking, makeEvent, NOW } from '../test/factories';
import { bookingBlockReason, canCancelBooking, hasStarted, isSoldOut } from './eventRules';

describe('event rules', () => {
  it('detects a sold-out event', () => {
    expect(isSoldOut(makeEvent({ seatsAvailable: 0 }))).toBe(true);
    expect(isSoldOut(makeEvent({ seatsAvailable: 1 }))).toBe(false);
  });

  it('treats the exact start time as started', () => {
    expect(hasStarted(makeEvent({ startsAt: NOW.toISOString() }), NOW)).toBe(true);
    expect(hasStarted(makeEvent({ startsAt: daysFromNow(1) }), NOW)).toBe(false);
  });

  it('explains why an event cannot be booked, preferring "started"', () => {
    expect(bookingBlockReason(makeEvent(), NOW)).toBeNull();
    expect(bookingBlockReason(makeEvent({ seatsAvailable: 0 }), NOW)).toBe('Sold out');
    expect(bookingBlockReason(makeEvent({ seatsAvailable: 0, startsAt: daysFromNow(-1) }), NOW)).toBe(
      'Already started',
    );
  });

  it('allows cancelling only confirmed bookings for events that have not started', () => {
    expect(canCancelBooking(makeBooking(), NOW)).toBe(true);
    expect(canCancelBooking(makeBooking({ status: 'cancelled' }), NOW)).toBe(false);
    const started = makeBooking();
    started.event.startsAt = daysFromNow(-0.1);
    expect(canCancelBooking(started, NOW)).toBe(false);
  });
});
