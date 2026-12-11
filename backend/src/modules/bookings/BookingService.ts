import type { UnitOfWork } from '../../db/UnitOfWork.js';
import type { Clock } from '../../shared/Clock.js';
import {
  BusinessRuleError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../shared/errors.js';
import type { Event } from '../events/Event.js';
import type { EventRepository } from '../events/EventRepository.js';
import { summariseEvent, type BookingWithEvent } from './Booking.js';
import type { BookingRepository } from './BookingRepository.js';

/**
 * Booking use cases. Each write runs in one transaction, so the seat count
 * and the booking record can never disagree.
 */
export class BookingService {
  constructor(
    private readonly uow: UnitOfWork,
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: Clock,
  ) {}

  book(userId: string, eventId: string, tickets: number): BookingWithEvent {
    return this.uow.transaction(() => {
      const event = this.events.findById(eventId);
      if (!event) throw new NotFoundError('Event not found');
      this.assertNotStarted(event, 'it cannot be booked');
      if (event.seatsAvailable === 0) {
        throw new BusinessRuleError('This event is sold out');
      }
      if (tickets > event.seatsAvailable) {
        throw new BusinessRuleError(`Only ${event.seatsAvailable} seats available`);
      }

      const updatedEvent = this.events.adjustSeats(event.id, -tickets);
      // Defence in depth: the guarded UPDATE refuses to oversell even if the
      // checks above were somehow raced.
      if (!updatedEvent) throw new BusinessRuleError('Not enough seats available');
      const booking = this.bookings.create({
        userId,
        eventId: event.id,
        tickets,
        unitPriceCents: event.priceCents,
        totalPriceCents: event.priceCents * tickets,
        bookedAt: this.clock.now().toISOString(),
      });
      return { ...booking, event: summariseEvent(updatedEvent) };
    });
  }

  listForUser(userId: string): BookingWithEvent[] {
    return this.bookings.listForUser(userId);
  }

  cancel(userId: string, bookingId: string): BookingWithEvent {
    return this.uow.transaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) throw new NotFoundError('Booking not found');
      if (booking.userId !== userId) {
        throw new ForbiddenError('Only the user who made this booking can cancel it');
      }
      if (booking.status === 'cancelled') {
        throw new ConflictError('This booking is already cancelled');
      }
      // Bookings cascade-delete with their event, so the event always exists here.
      const event = this.events.findById(booking.eventId) as Event;
      this.assertNotStarted(event, 'the booking can no longer be cancelled');

      const updatedEvent = this.events.adjustSeats(event.id, booking.tickets) as Event;
      const cancelled = this.bookings.markCancelled(booking.id, this.clock.now().toISOString());
      return { ...cancelled, event: summariseEvent(updatedEvent) };
    });
  }

  private assertNotStarted(event: Event, consequence: string): void {
    if (new Date(event.startsAt) <= this.clock.now()) {
      throw new BusinessRuleError(`This event has already started, so ${consequence}`);
    }
  }
}
