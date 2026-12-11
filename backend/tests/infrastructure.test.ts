import express from 'express';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../src/config/config.js';
import { AppDatabase } from '../src/db/AppDatabase.js';
import { errorHandler } from '../src/http/middleware/errorHandler.js';
import { SystemClock } from '../src/shared/Clock.js';
import { buildTestApp } from './helpers/testApp.js';

describe('loadConfig', () => {
  it('applies sensible development defaults', () => {
    const config = loadConfig({});

    expect(config).toMatchObject({
      port: 4000,
      databasePath: './data/app.db',
      jwtExpiresIn: '1d',
      corsOrigins: ['http://localhost:5173'],
      bcryptRounds: 10,
      logRequests: true,
    });
    expect(config.jwtSecret).toEqual(expect.any(String));
  });

  it('reads values from the environment', () => {
    const config = loadConfig({
      PORT: '8080',
      DATABASE_PATH: '/data/x.db',
      JWT_SECRET: 's3cret',
      JWT_EXPIRES_IN: '2h',
      CORS_ORIGIN: 'https://a.example, https://b.example',
      BCRYPT_ROUNDS: '12',
      NODE_ENV: 'test',
    });

    expect(config).toEqual({
      port: 8080,
      databasePath: '/data/x.db',
      jwtSecret: 's3cret',
      jwtExpiresIn: '2h',
      corsOrigins: ['https://a.example', 'https://b.example'],
      bcryptRounds: 12,
      logRequests: false,
    });
  });

  it('refuses to start in production without a JWT secret', () => {
    expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow(/JWT_SECRET/);
  });
});

describe('AppDatabase', () => {
  let dir: string | undefined;
  afterEach(() => {
    if (dir) rmSync(dir, { recursive: true, force: true });
    dir = undefined;
  });

  it('persists data to a file and does not re-run migrations on reopen', () => {
    dir = mkdtempSync(join(tmpdir(), 'tickets-db-'));
    const path = join(dir, 'nested', 'app.db');

    const first = new AppDatabase(path);
    first.connection
      .prepare("INSERT INTO users VALUES ('u1', 'N', 'n@example.com', 'h', 'user', 'now')")
      .run();
    first.close();
    const second = new AppDatabase(path);

    const count = second.connection.prepare('SELECT COUNT(*) AS n FROM users').get();
    const migrations = second.connection.prepare('SELECT COUNT(*) AS n FROM schema_migrations').get();
    second.close();
    expect(count?.n).toBe(1);
    expect(migrations?.n).toBe(3);
  });

  it('rolls back a transaction when the work throws', () => {
    const db = new AppDatabase(':memory:');

    expect(() =>
      db.transaction(() => {
        db.connection
          .prepare("INSERT INTO users VALUES ('u1', 'N', 'n@example.com', 'h', 'user', 'now')")
          .run();
        throw new Error('boom');
      }),
    ).toThrow('boom');

    expect(db.connection.prepare('SELECT COUNT(*) AS n FROM users').get()?.n).toBe(0);
  });
});

describe('errorHandler', () => {
  it('hides unexpected errors behind a generic 500', async () => {
    const app = express();
    app.get('/boom', () => {
      throw new Error('secret internals');
    });
    app.use(errorHandler);
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);

    const res = await request(app).get('/boom');

    spy.mockRestore();
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Internal server error', code: 'INTERNAL' });
  });
});

describe('SystemClock', () => {
  it('returns the current time', () => {
    const before = Date.now();

    const now = new SystemClock().now().getTime();

    expect(now).toBeGreaterThanOrEqual(before);
    expect(now).toBeLessThanOrEqual(Date.now());
  });
});

describe('request logging', () => {
  it('can be enabled without affecting responses', async () => {
    const { app } = buildTestApp({ logRequests: true });

    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
  });
});
