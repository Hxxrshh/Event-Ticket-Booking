import type { Clock } from '../../shared/Clock.js';
import { ConflictError, NotFoundError, ValidationError } from '../../shared/errors.js';
import { toCents, type Event } from './Event.js';
import type { EventChanges, EventRepository } from './EventRepository.js';
import type { CreateEventInput, SearchEventsQuery, UpdateEventInput } from './eventSchemas.js';

/** Event catalogue use cases and the rules that protect it. */
export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  create(input: CreateEventInput): Event {
    this.assertInFuture(input.startsAt);
    this.assertCodeAvailable(input.code);
    return this.events.create({
      code: input.code,
      name: input.name,
      venue: input.venue,
      category: input.category,
      description: input.description ?? '',
      startsAt: input.startsAt,
      priceCents: toCents(input.price),
      seatsAvailable: input.seatsAvailable,
    });
  }

  listUpcoming(): Event[] {
    return this.events.listUpcoming(this.clock.now());
  }

  search(query: SearchEventsQuery): Event[] {
    return this.events.search({
      nameContains: query.name,
      venueContains: query.venue,
      category: query.category,
      startsFrom: query.from,
      startsTo: query.to,
      startsAfter: query.includePast ? undefined : this.clock.now().toISOString(),
      minPriceCents: query.minPrice === undefined ? undefined : toCents(query.minPrice),
      maxPriceCents: query.maxPrice === undefined ? undefined : toCents(query.maxPrice),
    });
  }

  getById(id: string): Event {
    const event = this.events.findById(id);
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  update(id: string, input: UpdateEventInput): Event {
    this.getById(id);
    if (input.startsAt !== undefined) this.assertInFuture(input.startsAt);
    if (input.code !== undefined) this.assertCodeAvailable(input.code, id);

    const { price, ...rest } = input;
    const changes: EventChanges = Object.fromEntries(
      Object.entries(rest).filter(([, value]) => value !== undefined),
    );
    if (price !== undefined) changes.priceCents = toCents(price);
    return this.events.update(id, changes);
  }

  addSeats(id: string, seats: number): Event {
    const event = this.events.adjustSeats(id, seats);
    if (!event) throw new NotFoundError('Event not found');
    return event;
  }

  delete(id: string): void {
    if (!this.events.delete(id)) throw new NotFoundError('Event not found');
  }

  /** Event codes are unique; `exceptId` lets an event keep its own code on update. */
  private assertCodeAvailable(code: string, exceptId?: string): void {
    const holder = this.events.findByCode(code);
    if (holder && holder.id !== exceptId) {
      throw new ConflictError(`Event code "${code}" already exists`);
    }
  }

  private assertInFuture(startsAt: string): void {
    if (new Date(startsAt) <= this.clock.now()) {
      throw new ValidationError('Event date and time must be in the future');
    }
  }
}
