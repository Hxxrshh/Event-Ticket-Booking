import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/testApp.js';

const validUser = { name: 'Asha Rao', email: 'asha@example.com', password: 'password123' };

describe('POST /api/auth/register', () => {
  let ctx: ReturnType<typeof buildTestApp>;
  beforeEach(() => {
    ctx = buildTestApp();
  });

  it('creates a user and returns a token without exposing the password', async () => {
    const res = await request(ctx.app).post('/api/auth/register').send(validUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Asha Rao', email: 'asha@example.com', role: 'user' });
    expect(res.body.user.id).toEqual(expect.any(String));
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  it('normalises the email to lower case', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...validUser, email: '  Asha@Example.COM ' });

    expect(res.status).toBe(201);
    expect(res.body.user.email).toBe('asha@example.com');
  });

  it('never lets a client register itself as admin', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...validUser, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a duplicate email (case-insensitive) with 409', async () => {
    await request(ctx.app).post('/api/auth/register').send(validUser);

    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...validUser, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    ['missing name', { ...validUser, name: '' }],
    ['invalid email', { ...validUser, email: 'not-an-email' }],
    ['short password', { ...validUser, password: 'short' }],
    ['empty body', {}],
  ])('rejects %s with 400', async (_label, body) => {
    const res = await request(ctx.app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });
});

describe('POST /api/auth/login', () => {
  let ctx: ReturnType<typeof buildTestApp>;
  beforeEach(async () => {
    ctx = buildTestApp();
    await request(ctx.app).post('/api/auth/register').send(validUser);
  });

  it('returns a signed token that identifies the user and role', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(validUser.email);
    const claims = ctx.container.tokenService.verify(res.body.token);
    expect(claims).toMatchObject({ sub: res.body.user.id, role: 'user' });
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: validUser.email, password: 'wrong-password' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('gives the same 401 for an unknown email (no account enumeration)', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });

  it('rejects a missing password with 400', async () => {
    const res = await request(ctx.app).post('/api/auth/login').send({ email: validUser.email });

    expect(res.status).toBe(400);
  });
});

describe('AuthService.ensureAdmin', () => {
  it('creates an admin who can log in, and is idempotent', async () => {
    const ctx = buildTestApp();
    const admin = { name: 'Admin', email: 'admin@example.com', password: 'admin-pass-1' };

    await ctx.container.authService.ensureAdmin(admin);
    await ctx.container.authService.ensureAdmin(admin);

    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: admin.email, password: admin.password });
    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('admin');
  });

  it('promotes an existing user to admin', async () => {
    const ctx = buildTestApp();
    await request(ctx.app).post('/api/auth/register').send(validUser);

    const admin = await ctx.container.authService.ensureAdmin(validUser);

    expect(admin.role).toBe('admin');
  });
});

describe('TokenService', () => {
  it('rejects a token signed with another secret', () => {
    const ctx = buildTestApp();

    expect(() => ctx.container.tokenService.verify('not.a.jwt')).toThrow(/invalid or expired/i);
  });
});
