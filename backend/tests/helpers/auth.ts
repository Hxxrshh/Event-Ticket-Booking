import type { Express } from 'express';
import request from 'supertest';
import type { Container } from '../../src/container.js';

let counter = 0;

/** Registers a fresh regular user and returns its bearer token and id. */
export async function registerUser(app: Express, name = 'Test User') {
  counter += 1;
  const res = await request(app)
    .post('/api/auth/register')
    .send({ name, email: `user${counter}@example.com`, password: 'password123' });
  return { token: res.body.token as string, userId: res.body.user.id as string };
}

/** Creates (or re-uses) the admin account and returns its bearer token. */
export async function loginAdmin(app: Express, container: Container) {
  const credentials = { name: 'Admin', email: 'admin@example.com', password: 'admin-pass-1' };
  await container.authService.ensureAdmin(credentials);
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: credentials.email, password: credentials.password });
  return { token: res.body.token as string };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
