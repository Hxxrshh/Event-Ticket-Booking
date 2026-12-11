import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, loginAdmin, registerUser } from './helpers/auth.js';
import { daysFromNow, eventPayload } from './helpers/fixtures.js';
import { buildTestApp } from './helpers/testApp.js';

let ctx: ReturnType<typeof buildTestApp>;
let app: Express;
let adminToken: string;
let userToken: string;

beforeEach(async () => {
  ctx = buildTestApp();
  app = ctx.app;
  adminToken = (await loginAdmin(app, ctx.container)).token;
  userToken = (await registerUser(app)).token;
});

const createEvent = (overrides: Record<string, unknown> = {}) =>
  request(app).post('/api/events').set(bearer(adminToken)).send(eventPayload(overrides));

describe('authentication on event routes', () => {
  it('rejects requests without a token with 401', async () => {
    const res = await request(app).get('/api/events');

    expect(res.status).toBe(401);
  });

  it('rejects a malformed Authorization header with 401', async () => {
    const res = await request(app).get('/api/events').set('Authorization', 'Token abc');

    expect(res.status).toBe(401);
  });

  it('rejects an invalid token with 401', async () => {
    const res = await request(app).get('/api/events').set(bearer('garbage'));

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/invalid or expired/i);
  });

  it('rejects a token whose user no longer exists with 401', async () => {
    const token = ctx.container.tokenService.issue({ sub: 'ghost-user', role: 'admin' });

    const res = await request(app).get('/api/events').set(bearer(token));

    expect(res.status).toBe(401);
  });
});

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const payload = eventPayload({ code: 'rock-2030', price: 49.99, seatsAvailable: 120 });

    const res = await request(app).post('/api/events').set(bearer(adminToken)).send(payload);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      code: 'ROCK-2030',
      name: payload.name,
      venue: 'City Arena',
      category: 'concert',
      startsAt: payload.startsAt,
      price: 49.99,
      seatsAvailable: 120,
    });
    expect(res.body.id).toEqual(expect.any(String));
  });

  it('forbids regular users (403)', async () => {
    const res = await request(app).post('/api/events').set(bearer(userToken)).send(eventPayload());

    expect(res.status).toBe(403);
  });

  it('rejects a duplicate event code, ignoring case, with 409', async () => {
    await createEvent({ code: 'JAZZ-1' });

    const res = await createEvent({ code: 'jazz-1' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/event code "JAZZ-1" already exists/i);
  });

  it.each([
    ['unknown category', { category: 'circus' }],
    ['negative price', { price: -1 }],
    ['more than two decimals', { price: 10.999 }],
    ['negative seats', { seatsAvailable: -5 }],
    ['fractional seats', { seatsAvailable: 2.5 }],
    ['invalid date', { startsAt: 'next friday' }],
    ['date in the past', { startsAt: daysFromNow(-1) }],
    ['blank name', { name: '   ' }],
    ['missing code', { code: undefined }],
  ])('rejects %s with 400', async (_label, overrides) => {
    const res = await createEvent(overrides);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await createEvent({ name: 'Later', startsAt: daysFromNow(20) });
    await createEvent({ name: 'Sooner', startsAt: daysFromNow(2) });
    await createEvent({ name: 'Soon-to-pass', startsAt: daysFromNow(1) });
    ctx.clock.set(new Date(daysFromNow(1.5)));

    const res = await request(app).get('/api/events').set(bearer(userToken));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { name: string }) => e.name)).toEqual(['Sooner', 'Later']);
  });
});

describe('GET /api/events/:id', () => {
  it('returns a single event', async () => {
    const created = await createEvent({ name: 'Solo' });

    const res = await request(app).get(`/api/events/${created.body.id}`).set(bearer(userToken));

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Solo');
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).get('/api/events/nope').set(bearer(userToken));

    expect(res.status).toBe(404);
  });
});

describe('PUT /api/events/:id', () => {
  it('lets an admin update details', async () => {
    const created = await createEvent();

    const res = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set(bearer(adminToken))
      .send({ name: 'Renamed', venue: 'Open Grounds', price: 10 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ name: 'Renamed', venue: 'Open Grounds', price: 10 });
    expect(res.body.code).toBe(created.body.code);
  });

  it('allows keeping the same code', async () => {
    const created = await createEvent({ code: 'SAME-1' });

    const res = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set(bearer(adminToken))
      .send({ code: 'same-1', name: 'Still same code' });

    expect(res.status).toBe(200);
  });

  it("rejects taking another event's code with 409", async () => {
    await createEvent({ code: 'TAKEN-1' });
    const other = await createEvent({ code: 'FREE-1' });

    const res = await request(app)
      .put(`/api/events/${other.body.id}`)
      .set(bearer(adminToken))
      .send({ code: 'TAKEN-1' });

    expect(res.status).toBe(409);
  });

  it('rejects an empty update with 400', async () => {
    const created = await createEvent();

    const res = await request(app).put(`/api/events/${created.body.id}`).set(bearer(adminToken)).send({});

    expect(res.status).toBe(400);
  });

  it('forbids regular users (403)', async () => {
    const created = await createEvent();

    const res = await request(app)
      .put(`/api/events/${created.body.id}`)
      .set(bearer(userToken))
      .send({ name: 'Hacked' });

    expect(res.status).toBe(403);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).put('/api/events/nope').set(bearer(adminToken)).send({ name: 'X' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const created = await createEvent();

    const res = await request(app).delete(`/api/events/${created.body.id}`).set(bearer(adminToken));
    const after = await request(app).get(`/api/events/${created.body.id}`).set(bearer(adminToken));

    expect(res.status).toBe(204);
    expect(after.status).toBe(404);
  });

  it('forbids regular users (403)', async () => {
    const created = await createEvent();

    const res = await request(app).delete(`/api/events/${created.body.id}`).set(bearer(userToken));

    expect(res.status).toBe(403);
  });

  it('returns 404 for an unknown id', async () => {
    const res = await request(app).delete('/api/events/nope').set(bearer(adminToken));

    expect(res.status).toBe(404);
  });
});
