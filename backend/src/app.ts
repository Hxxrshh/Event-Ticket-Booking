import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { buildContainer, type Container, type ContainerDeps } from './container.js';
import { errorHandler, notFoundHandler } from './http/middleware/errorHandler.js';
import { authRoutes } from './modules/auth/authRoutes.js';
import { bookingRoutes } from './modules/bookings/bookingRoutes.js';
import { eventRoutes } from './modules/events/eventRoutes.js';

/**
 * Builds the Express application from its dependencies. It does not listen
 * on a port, so tests can drive it in-process with Supertest.
 */
export function createApp(deps: ContainerDeps): { app: Express; container: Container } {
  const container = buildContainer(deps);
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(cors({ origin: deps.config.corsOrigins }));
  app.use(express.json({ limit: '100kb' }));
  if (deps.config.logRequests) {
    app.use(morgan('dev'));
  }

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  app.use('/api/auth', authRoutes(container.authService));
  app.use('/api', bookingRoutes(container.bookingService, container.requireAuth));
  app.use('/api/events', eventRoutes(container.eventService, container.requireAuth));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return { app, container };
}
