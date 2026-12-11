import { randomUUID } from 'node:crypto';
import type { AppDatabase } from '../../db/AppDatabase.js';
import type { Event, EventCategory } from './Event.js';

export type NewEvent = Omit<Event, 'id' | 'createdAt' | 'updatedAt'>;
export type EventChanges = Partial<NewEvent>;

/** Persistence port for events. */
export interface EventRepository {
  create(event: NewEvent): Event;
  findById(id: string): Event | undefined;
  findByCode(code: string): Event | undefined;
  listUpcoming(now: Date): Event[];
  update(id: string, changes: EventChanges): Event;
  delete(id: string): boolean;
}

type EventRow = {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  starts_at: string;
  price_cents: number;
  seats_available: number;
  created_at: string;
  updated_at: string;
};

export function toEvent(row: EventRow): Event {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    description: row.description,
    startsAt: row.starts_at,
    priceCents: row.price_cents,
    seatsAvailable: row.seats_available,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class SqliteEventRepository implements EventRepository {
  constructor(private readonly db: AppDatabase) {}

  create(event: NewEvent): Event {
    const now = new Date().toISOString();
    const created: Event = { ...event, id: randomUUID(), createdAt: now, updatedAt: now };
    this.db.connection
      .prepare(
        `INSERT INTO events (id, code, name, venue, category, description, starts_at, price_cents,
                             seats_available, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        created.id,
        created.code,
        created.name,
        created.venue,
        created.category,
        created.description,
        created.startsAt,
        created.priceCents,
        created.seatsAvailable,
        created.createdAt,
        created.updatedAt,
      );
    return created;
  }

  findById(id: string): Event | undefined {
    const row = this.db.connection.prepare('SELECT * FROM events WHERE id = ?').get(id);
    return row ? toEvent(row as EventRow) : undefined;
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.connection.prepare('SELECT * FROM events WHERE code = ?').get(code);
    return row ? toEvent(row as EventRow) : undefined;
  }

  listUpcoming(now: Date): Event[] {
    return this.db.connection
      .prepare('SELECT * FROM events WHERE starts_at > ? ORDER BY starts_at ASC, name ASC')
      .all(now.toISOString())
      .map((row) => toEvent(row as EventRow));
  }

  update(id: string, changes: EventChanges): Event {
    const current = this.findById(id);
    if (!current) throw new Error(`Event ${id} not found`);
    const next: Event = { ...current, ...changes, updatedAt: new Date().toISOString() };
    this.db.connection
      .prepare(
        `UPDATE events SET code = ?, name = ?, venue = ?, category = ?, description = ?, starts_at = ?,
                           price_cents = ?, seats_available = ?, updated_at = ?
         WHERE id = ?`,
      )
      .run(
        next.code,
        next.name,
        next.venue,
        next.category,
        next.description,
        next.startsAt,
        next.priceCents,
        next.seatsAvailable,
        next.updatedAt,
        id,
      );
    return next;
  }

  delete(id: string): boolean {
    const result = this.db.connection.prepare('DELETE FROM events WHERE id = ?').run(id);
    return Number(result.changes) > 0;
  }
}
