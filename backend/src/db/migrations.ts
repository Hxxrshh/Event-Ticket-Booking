/**
 * Ordered, append-only list of schema migrations.
 * Never edit a migration that has shipped; add a new one instead.
 */
export interface Migration {
  id: string;
  sql: string;
}

export const migrations: Migration[] = [
  {
    id: '001_create_users',
    sql: `
      CREATE TABLE users (
        id            TEXT PRIMARY KEY,
        name          TEXT NOT NULL,
        email         TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role          TEXT NOT NULL CHECK (role IN ('user', 'admin')),
        created_at    TEXT NOT NULL
      );
    `,
  },
  {
    // starts_at is stored as a UTC ISO-8601 string (always toISOString()),
    // so string comparison orders it chronologically.
    // price_cents is an integer to avoid floating-point money errors.
    id: '002_create_events',
    sql: `
      CREATE TABLE events (
        id              TEXT PRIMARY KEY,
        code            TEXT NOT NULL UNIQUE,
        name            TEXT NOT NULL,
        venue           TEXT NOT NULL,
        category        TEXT NOT NULL CHECK (category IN ('concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'other')),
        description     TEXT NOT NULL DEFAULT '',
        starts_at       TEXT NOT NULL,
        price_cents     INTEGER NOT NULL CHECK (price_cents >= 0),
        seats_available INTEGER NOT NULL CHECK (seats_available >= 0),
        created_at      TEXT NOT NULL,
        updated_at      TEXT NOT NULL
      );
      CREATE INDEX idx_events_starts_at ON events (starts_at);
    `,
  },
  {
    // unit_price_cents snapshots the ticket price at booking time, so later
    // price changes never alter what a customer paid.
    id: '003_create_bookings',
    sql: `
      CREATE TABLE bookings (
        id                TEXT PRIMARY KEY,
        user_id           TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
        event_id          TEXT NOT NULL REFERENCES events (id) ON DELETE CASCADE,
        tickets           INTEGER NOT NULL CHECK (tickets >= 1),
        unit_price_cents  INTEGER NOT NULL CHECK (unit_price_cents >= 0),
        total_price_cents INTEGER NOT NULL CHECK (total_price_cents >= 0),
        status            TEXT NOT NULL CHECK (status IN ('confirmed', 'cancelled')),
        booked_at         TEXT NOT NULL,
        cancelled_at      TEXT
      );
      CREATE INDEX idx_bookings_user ON bookings (user_id, booked_at);
      CREATE INDEX idx_bookings_event ON bookings (event_id);
    `,
  },
];
