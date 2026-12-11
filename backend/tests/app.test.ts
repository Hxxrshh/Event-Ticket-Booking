import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/testApp.js';

describe('application shell', () => {
  it('reports health on GET /api/health', async () => {
    const { app } = buildTestApp();

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const { app } = buildTestApp();

    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/not found/i);
  });

  it('rejects malformed JSON bodies with a 400', async () => {
    const { app } = buildTestApp();

    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": ');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/json/i);
  });
});
