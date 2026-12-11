import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { adminFromEnv } from '../src/seed/adminFromEnv.js';
import { seedDemoData } from '../src/seed/seedDemoData.js';
import { bearer, registerUser } from './helpers/auth.js';
import { buildTestApp } from './helpers/testApp.js';

const admin = { name: 'Admin', email: 'boss@example.com', password: 'boss-pass-1' };

describe('seedDemoData', () => {
  it('creates the admin and upcoming demo events once', async () => {
    const { app, container } = buildTestApp();

    const first = await seedDemoData(container, { admin, withDemoEvents: true });
    const second = await seedDemoData(container, { admin, withDemoEvents: true });

    const login = await request(app).post('/api/auth/login').send(admin);
    const { token } = await registerUser(app);
    const events = await request(app).get('/api/events').set(bearer(token));
    expect(login.body.user.role).toBe('admin');
    expect(first.eventsCreated).toBeGreaterThan(0);
    expect(second.eventsCreated).toBe(0);
    expect(events.body).toHaveLength(first.eventsCreated);
  });

  it('can seed only the admin', async () => {
    const { container } = buildTestApp();

    const result = await seedDemoData(container, { admin });

    expect(result.eventsCreated).toBe(0);
  });
});

describe('adminFromEnv', () => {
  it('returns credentials only when email and password are both set', () => {
    expect(adminFromEnv({})).toBeUndefined();
    expect(adminFromEnv({ ADMIN_EMAIL: 'a@b.co' })).toBeUndefined();
    expect(adminFromEnv({ ADMIN_EMAIL: 'a@b.co', ADMIN_PASSWORD: 'pw' })).toEqual({
      name: 'Admin',
      email: 'a@b.co',
      password: 'pw',
    });
  });
});
