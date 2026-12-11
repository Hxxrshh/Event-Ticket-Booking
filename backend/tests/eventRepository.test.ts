import { beforeEach, describe, expect, it } from 'vitest';
import { AppDatabase } from '../src/db/AppDatabase.js';
import { SqliteEventRepository } from '../src/modules/events/EventRepository.js';

describe('SqliteEventRepository.adjustSeats', () => {
  let repo: SqliteEventRepository;
  let eventId: string;

  beforeEach(() => {
    repo = new SqliteEventRepository(new AppDatabase(':memory:'));
    eventId = repo.create({
      code: 'SEATS-1',
      name: 'Seats',
      venue: 'Hall',
      category: 'concert',
      description: '',
      startsAt: '2030-02-01T10:00:00.000Z',
      priceCents: 1000,
      seatsAvailable: 5,
    }).id;
  });

  it('adds and removes seats atomically', () => {
    expect(repo.adjustSeats(eventId, 3)?.seatsAvailable).toBe(8);
    expect(repo.adjustSeats(eventId, -8)?.seatsAvailable).toBe(0);
  });

  it('refuses to go below zero and leaves the count untouched', () => {
    expect(repo.adjustSeats(eventId, -6)).toBeUndefined();
    expect(repo.findById(eventId)?.seatsAvailable).toBe(5);
  });

  it('returns undefined for an unknown event', () => {
    expect(repo.adjustSeats('missing', 1)).toBeUndefined();
  });
});
