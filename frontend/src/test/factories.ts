import type { Booking, TicketEvent } from '../api/types';

export const NOW = new Date('2030-01-01T10:00:00.000Z');
const DAY = 24 * 60 * 60 * 1000;
export const daysFromNow = (days: number) => new Date(NOW.getTime() + days * DAY).toISOString();

export function makeEvent(overrides: Partial<TicketEvent> = {}): TicketEvent {
  return {
    id: 'evt-1',
    code: 'ROCK-1',
    name: 'Rock Night',
    venue: 'City Arena',
    category: 'concert',
    description: 'Loud guitars.',
    startsAt: daysFromNow(5),
    price: 49.5,
    seatsAvailable: 20,
    createdAt: NOW.toISOString(),
    updatedAt: NOW.toISOString(),
    ...overrides,
  };
}

export function makeBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: 'bkg-1',
    userId: 'user-1',
    eventId: 'evt-1',
    tickets: 2,
    unitPrice: 49.5,
    totalPrice: 99,
    status: 'confirmed',
    bookedAt: NOW.toISOString(),
    cancelledAt: null,
    event: {
      id: 'evt-1',
      code: 'ROCK-1',
      name: 'Rock Night',
      venue: 'City Arena',
      category: 'concert',
      startsAt: daysFromNow(5),
    },
    ...overrides,
  };
}
