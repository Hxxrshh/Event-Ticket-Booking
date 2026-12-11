import { Router } from 'express';
import type { AuthService } from './AuthService.js';
import { loginSchema, registerSchema } from './authSchemas.js';

/** HTTP adapter for authentication: parse input, call the service, shape the response. */
export function authRoutes(authService: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const input = registerSchema.parse(req.body);
    res.status(201).json(await authService.register(input));
  });

  router.post('/login', async (req, res) => {
    const input = loginSchema.parse(req.body);
    res.json(await authService.login(input));
  });

  return router;
}
