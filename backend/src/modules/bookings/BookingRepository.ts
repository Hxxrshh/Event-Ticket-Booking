import { randomUUID } from 'node:crypto';
import type { AppDatabase } from '../../db/AppDatabase.js';
import type { EventCategory } from '../events/Event.js';
import type { Booking, BookingStatus, BookingWithEvent } from './Booking.js';

export type NewBooking = Omit<Booking, 'id' | 'cancelledAt' | 'status'>;

/** Persistence port for bookings. */
export interface BookingRepository {
  create(booking: NewBooking): Booking;
  findById(id: string): Booking | undefined;
  listForUser(userId: string): BookingWithEvent[];
  markCancelled(id: string, cancelledAt: string): Booking;
}

type BookingRow = {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  unit_price_cents: number;
  total_price_cents: number;
  status: BookingStatus;
  booked_at: string;
  cancelled_at: string | null;
};

type BookingWithEventRow = BookingRow & {
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: EventCategory;
  event_starts_at: string;
};

function toBooking(row: BookingRow): Booking {
  return {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    unitPriceCents: row.unit_price_cents,
    totalPriceCents: row.total_price_cents,
    status: row.status,
    bookedAt: row.booked_at,
    cancelledAt: row.cancelled_at,
  };
}

export class SqliteBookingRepository implements BookingRepository {
  constructor(private readonly db: AppDatabase) {}

  create(booking: NewBooking): Booking {
    const created: Booking = { ...booking, id: randomUUID(), status: 'confirmed', cancelledAt: null };
    this.db.connection
      .prepare(
        `INSERT INTO bookings (id, user_id, event_id, tickets, unit_price_cents, total_price_cents,
                               status, booked_at, cancelled_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
      )
      .run(
        created.id,
        created.userId,
        created.eventId,
        created.tickets,
        created.unitPriceCents,
        created.totalPriceCents,
        created.status,
        created.bookedAt,
      );
    return created;
  }

  findById(id: string): Booking | undefined {
    const row = this.db.connection.prepare('SELECT * FROM bookings WHERE id = ?').get(id);
    return row ? toBooking(row as BookingRow) : undefined;
  }

  listForUser(userId: string): BookingWithEvent[] {
    return this.db.connection
      .prepare(
        `SELECT b.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
                e.category AS event_category, e.starts_at AS event_starts_at
         FROM bookings b JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?
         ORDER BY b.booked_at DESC, b.rowid DESC`,
      )
      .all(userId)
      .map((raw) => {
        const row = raw as BookingWithEventRow;
        return {
          ...toBooking(row),
          event: {
            id: row.event_id,
            code: row.event_code,
            name: row.event_name,
            venue: row.event_venue,
            category: row.event_category,
            startsAt: row.event_starts_at,
          },
        };
      });
  }

  markCancelled(id: string, cancelledAt: string): Booking {
    this.db.connection
      .prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ?")
      .run(cancelledAt, id);
    const updated = this.findById(id);
    if (!updated) throw new Error(`Booking ${id} not found`);
    return updated;
  }
}
