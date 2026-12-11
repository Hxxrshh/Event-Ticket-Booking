import type { Express } from 'express';
import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, loginAdmin, registerUser } from './helpers/auth.js';
import { daysFromNow, eventPayload } from './helpers/fixtures.js';
import { buildTestApp } from './helpers/testApp.js';

let app: Express;
let ctx: ReturnType<typeof buildTestApp>;
let userToken: string;

const search = (query: Record<string, string>) =>
  request(app).get('/api/events/search').query(query).set(bearer(userToken));

const names = (res: request.Response) => res.body.map((e: { name: string }) => e.name).sort();

beforeEach(async () => {
  ctx = buildTestApp();
  app = ctx.app;
  const admin = (await loginAdmin(app, ctx.container)).token;
  userToken = (await registerUser(app)).token;

  const seed = [
    { name: 'Rock Night', venue: 'City Arena', category: 'concert', price: 50, startsAt: daysFromNow(5) },
    { name: 'Jazz Evening', venue: 'Blue Hall', category: 'concert', price: 30, startsAt: daysFromNow(12) },
    { name: 'Tech Summit', venue: 'Expo Centre', category: 'conference', price: 199.5, startsAt: daysFromNow(20) },
    { name: 'Cup Final', venue: 'City Stadium', category: 'sports', price: 75, startsAt: daysFromNow(30) },
    { name: 'Hamlet', venue: 'Royal Theatre', category: 'theatre', price: 0, startsAt: daysFromNow(3) },
  ];
  for (const event of seed) {
    await request(app).post('/api/events').set(bearer(admin)).send(eventPayload(event));
  }
});

describe('GET /api/events/search', () => {
  it('requires authentication', async () => {
    const res = await request(app).get('/api/events/search');

    expect(res.status).toBe(401);
  });

  it('returns every upcoming event when no filter is given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(5);
  });

  it('matches name as a case-insensitive substring', async () => {
    expect(names(await search({ name: 'jAzZ' }))).toEqual(['Jazz Evening']);
  });

  it('matches venue as a case-insensitive substring', async () => {
    expect(names(await search({ venue: 'city' }))).toEqual(['Cup Final', 'Rock Night']);
  });

  it('filters by category', async () => {
    expect(names(await search({ category: 'concert' }))).toEqual(['Jazz Evening', 'Rock Night']);
  });

  it('filters by an inclusive date range', async () => {
    const res = await search({ from: daysFromNow(4), to: daysFromNow(20) });

    expect(names(res)).toEqual(['Jazz Evening', 'Rock Night', 'Tech Summit']);
  });

  it('treats date-only bounds as whole days (UTC)', async () => {
    const day = daysFromNow(12).slice(0, 10);

    expect(names(await search({ from: day, to: day }))).toEqual(['Jazz Evening']);
  });

  it('filters by an inclusive price range', async () => {
    expect(names(await search({ minPrice: '30', maxPrice: '75' }))).toEqual([
      'Cup Final',
      'Jazz Evening',
      'Rock Night',
    ]);
  });

  it('combines filters with AND', async () => {
    expect(names(await search({ category: 'concert', maxPrice: '40' }))).toEqual(['Jazz Evening']);
  });

  it('treats LIKE wildcards in the text as literal characters', async () => {
    expect(await search({ name: '%' }).then((r) => r.body)).toEqual([]);
  });

  it('excludes past events unless includePast=true', async () => {
    ctx.clock.set(new Date(daysFromNow(4)));

    expect(names(await search({ category: 'theatre' }))).toEqual([]);
    expect(names(await search({ category: 'theatre', includePast: 'true' }))).toEqual(['Hamlet']);
  });

  it.each([
    ['unknown category', { category: 'circus' }],
    ['non-numeric price', { minPrice: 'cheap' }],
    ['min price above max price', { minPrice: '100', maxPrice: '10' }],
    ['invalid date', { from: 'yesterday' }],
    ['from after to', { from: daysFromNow(10), to: daysFromNow(1) }],
  ])('rejects %s with 400', async (_label, query) => {
    const res = await search(query);

    expect(res.status).toBe(400);
  });
});
