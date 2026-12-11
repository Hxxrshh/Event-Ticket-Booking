import type { Booking, TicketEvent } from '../api/types';

/**
 * Client-side mirrors of the backend business rules, used only to drive the UI
 * (disable buttons, explain why). The server stays the source of truth.
 */

export const isSoldOut = (event: Pick<TicketEvent, 'seatsAvailable'>) => event.seatsAvailable <= 0;

export const hasStarted = (event: Pick<TicketEvent, 'startsAt'>, now: Date = new Date()) =>
  new Date(event.startsAt).getTime() <= now.getTime();

export type BookingBlockReason = 'Already started' | 'Sold out';

/** Why an event cannot be booked right now, or null if it can. */
export function bookingBlockReason(event: TicketEvent, now: Date = new Date()): BookingBlockReason | null {
  if (hasStarted(event, now)) return 'Already started';
  if (isSoldOut(event)) return 'Sold out';
  return null;
}

/** A booking can be cancelled while it is confirmed and its event has not started. */
export const canCancelBooking = (booking: Booking, now: Date = new Date()) =>
  booking.status === 'confirmed' && !hasStarted(booking.event, now);
