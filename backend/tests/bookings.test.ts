import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, loginAdmin, registerUser } from './helpers/auth.js';
import { daysFromNow, eventPayload } from './helpers/fixtures.js';
import { buildTestApp, TEST_NOW } from './helpers/testApp.js';

let ctx: ReturnType<typeof buildTestApp>;
let app: Express;
let adminToken: string;
let alice: { token: string; userId: string };
let bob: { token: string; userId: string };

beforeEach(async () => {
  ctx = buildTestApp();
  app = ctx.app;
  adminToken = (await loginAdmin(app, ctx.container)).token;
  alice = await registerUser(app, 'Alice');
  bob = await registerUser(app, 'Bob');
});

async function createEvent(overrides: Record<string, unknown> = {}) {
  const res = await request(app)
    .post('/api/events')
    .set(bearer(adminToken))
    .send(eventPayload({ price: 25.5, seatsAvailable: 10, startsAt: daysFromNow(7), ...overrides }));
  return res.body as { id: string; seatsAvailable: number; name: string };
}

const book = (eventId: string, token: string, body: unknown) =>
  request(app).post(`/api/events/${eventId}/book`).set(bearer(token)).send(body as object);

const seatsOf = async (eventId: string) =>
  (await request(app).get(`/api/events/${eventId}`).set(bearer(adminToken))).body.seatsAvailable;

describe('POST /api/events/:id/book', () => {
  it('books tickets, stores a full booking record and decreases seats', async () => {
    const event = await createEvent();

    const res = await book(event.id, alice.token, { tickets: 3 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      eventId: event.id,
      userId: alice.userId,
      tickets: 3,
      unitPrice: 25.5,
      totalPrice: 76.5,
      status: 'confirmed',
      bookedAt: TEST_NOW.toISOString(),
      cancelledAt: null,
    });
    expect(res.body.event).toMatchObject({ id: event.id, name: event.name });
    expect(await seatsOf(event.id)).toBe(7);
  });

  it('keeps the price at the time of booking when the event price later changes', async () => {
    const event = await createEvent({ price: 10 });
    await book(event.id, alice.token, { tickets: 2 });
    await request(app).put(`/api/events/${event.id}`).set(bearer(adminToken)).send({ price: 99 });

    const mine = await request(app).get('/api/bookings/me').set(bearer(alice.token));

    expect(mine.body[0]).toMatchObject({ unitPrice: 10, totalPrice: 20 });
  });

  it('allows booking exactly the remaining seats, then reports sold out', async () => {
    const event = await createEvent({ seatsAvailable: 4 });

    const first = await book(event.id, alice.token, { tickets: 4 });
    const second = await book(event.id, bob.token, { tickets: 1 });

    expect(first.status).toBe(201);
    expect(second.status).toBe(422);
    expect(second.body.error).toMatch(/sold out/i);
    expect(await seatsOf(event.id)).toBe(0);
  });

  it('rejects more tickets than available with a clear error and leaves seats unchanged', async () => {
    const event = await createEvent({ seatsAvailable: 5 });

    const res = await book(event.id, alice.token, { tickets: 6 });

    expect(res.status).toBe(422);
    expect(res.body.error).toBe('Only 5 seats available');
    expect(await seatsOf(event.id)).toBe(5);
  });

  it.each([
    ['zero', { tickets: 0 }],
    ['negative', { tickets: -2 }],
    ['fractional', { tickets: 1.5 }],
    ['a string', { tickets: '2' }],
    ['missing', {}],
  ])('rejects a %s ticket count with 400 and leaves seats unchanged', async (_label, body) => {
    const event = await createEvent({ seatsAvailable: 5 });

    const res = await book(event.id, alice.token, body);

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/whole number of at least 1|tickets/i);
    expect(await seatsOf(event.id)).toBe(5);
  });

  it('rejects booking an event that has already started', async () => {
    const event = await createEvent({ startsAt: daysFromNow(1) });
    ctx.clock.set(new Date(daysFromNow(1)));

    const res = await book(event.id, alice.token, { tickets: 1 });

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/already started/i);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book('nope', alice.token, { tickets: 1 });

    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const event = await createEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });

    expect(res.status).toBe(401);
  });
});

describe('POST /api/events/:id/add-seats', () => {
  const addSeats = (eventId: string, token: string, body: unknown) =>
    request(app).post(`/api/events/${eventId}/add-seats`).set(bearer(token)).send(body as object);

  it('lets an admin add seats', async () => {
    const event = await createEvent({ seatsAvailable: 10 });

    const res = await addSeats(event.id, adminToken, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(60);
  });

  it('re-opens a sold-out event', async () => {
    const event = await createEvent({ seatsAvailable: 1 });
    await book(event.id, alice.token, { tickets: 1 });

    await addSeats(event.id, adminToken, { seats: 2 });
    const res = await book(event.id, bob.token, { tickets: 2 });

    expect(res.status).toBe(201);
  });

  it('forbids regular users (403)', async () => {
    const event = await createEvent();

    const res = await addSeats(event.id, alice.token, { seats: 5 });

    expect(res.status).toBe(403);
  });

  it.each([[{ seats: 0 }], [{ seats: -3 }], [{ seats: 1.5 }], [{}]])(
    'rejects invalid payload %j with 400',
    async (body) => {
      const event = await createEvent();

      const res = await addSeats(event.id, adminToken, body);

      expect(res.status).toBe(400);
      expect(await seatsOf(event.id)).toBe(10);
    },
  );

  it('returns 404 for an unknown event', async () => {
    const res = await addSeats('nope', adminToken, { seats: 5 });

    expect(res.status).toBe(404);
  });
});

describe('GET /api/bookings/me', () => {
  it("returns only the caller's bookings, newest first, with event details", async () => {
    const first = await createEvent({ name: 'First' });
    const second = await createEvent({ name: 'Second' });
    await book(first.id, alice.token, { tickets: 1 });
    ctx.clock.set(new Date(TEST_NOW.getTime() + 60_000));
    await book(second.id, alice.token, { tickets: 2 });
    await book(second.id, bob.token, { tickets: 1 });

    const res = await request(app).get('/api/bookings/me').set(bearer(alice.token));

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body.map((b: { event: { name: string } }) => b.event.name)).toEqual(['Second', 'First']);
    expect(res.body.every((b: { userId: string }) => b.userId === alice.userId)).toBe(true);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/bookings/me');

    expect(res.status).toBe(401);
  });
});

describe('POST /api/bookings/:id/cancel', () => {
  const cancel = (bookingId: string, token: string) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

  it('cancels the booking and returns its tickets to the event', async () => {
    const event = await createEvent({ seatsAvailable: 10 });
    const booking = (await book(event.id, alice.token, { tickets: 4 })).body;

    const res = await cancel(booking.id, alice.token);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'cancelled', cancelledAt: TEST_NOW.toISOString() });
    expect(await seatsOf(event.id)).toBe(10);
  });

  it('cannot be cancelled twice', async () => {
    const event = await createEvent();
    const booking = (await book(event.id, alice.token, { tickets: 2 })).body;
    await cancel(booking.id, alice.token);

    const res = await cancel(booking.id, alice.token);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already cancelled/i);
    expect(await seatsOf(event.id)).toBe(10);
  });

  it("forbids cancelling someone else's booking, even for an admin", async () => {
    const event = await createEvent();
    const booking = (await book(event.id, alice.token, { tickets: 2 })).body;

    const byBob = await cancel(booking.id, bob.token);
    const byAdmin = await cancel(booking.id, adminToken);

    expect(byBob.status).toBe(403);
    expect(byAdmin.status).toBe(403);
    expect(await seatsOf(event.id)).toBe(8);
  });

  it('cannot cancel once the event has started', async () => {
    const event = await createEvent({ startsAt: daysFromNow(2) });
    const booking = (await book(event.id, alice.token, { tickets: 2 })).body;
    ctx.clock.set(new Date(daysFromNow(2)));

    const res = await cancel(booking.id, alice.token);

    expect(res.status).toBe(422);
    expect(res.body.error).toMatch(/already started/i);
  });

  it('returns 404 for an unknown booking', async () => {
    const res = await cancel('nope', alice.token);

    expect(res.status).toBe(404);
  });
});

describe('deleting an event', () => {
  it('also removes its bookings', async () => {
    const event = await createEvent();
    await book(event.id, alice.token, { tickets: 1 });

    await request(app).delete(`/api/events/${event.id}`).set(bearer(adminToken));
    const mine = await request(app).get('/api/bookings/me').set(bearer(alice.token));

    expect(mine.body).toEqual([]);
  });
});
