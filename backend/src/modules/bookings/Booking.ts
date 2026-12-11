import type { Event } from '../events/Event.js';

export type BookingStatus = 'confirmed' | 'cancelled';

export interface Booking {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  unitPriceCents: number;
  totalPriceCents: number;
  status: BookingStatus;
  bookedAt: string;
  cancelledAt: string | null;
}

/** The parts of an event shown next to a booking. */
export type BookingEventSummary = Pick<Event, 'id' | 'code' | 'name' | 'venue' | 'category' | 'startsAt'>;

export interface BookingWithEvent extends Booking {
  event: BookingEventSummary;
}

export interface BookingDto extends Omit<BookingWithEvent, 'unitPriceCents' | 'totalPriceCents'> {
  unitPrice: number;
  totalPrice: number;
}

export function toBookingDto({ unitPriceCents, totalPriceCents, ...rest }: BookingWithEvent): BookingDto {
  return { ...rest, unitPrice: unitPriceCents / 100, totalPrice: totalPriceCents / 100 };
}

export function summariseEvent(event: Event): BookingEventSummary {
  const { id, code, name, venue, category, startsAt } = event;
  return { id, code, name, venue, category, startsAt };
}
