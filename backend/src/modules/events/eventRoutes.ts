import { Router, type RequestHandler } from 'express';
import { requireRole } from '../../http/middleware/authenticate.js';
import { toEventDto } from './Event.js';
import type { EventService } from './EventService.js';
import {
  addSeatsSchema,
  createEventSchema,
  searchEventsSchema,
  updateEventSchema,
} from './eventSchemas.js';

/** HTTP adapter for the event catalogue. All routes require a logged-in user. */
export function eventRoutes(events: EventService, authenticate: RequestHandler): Router {
  const router = Router();
  const adminOnly = requireRole('admin');

  router.use(authenticate);

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming().map(toEventDto));
  });

  // Registered before '/:id' so "search" is not captured as an id.
  router.get('/search', (req, res) => {
    res.json(events.search(searchEventsSchema.parse(req.query)).map(toEventDto));
  });

  router.get('/:id', (req, res) => {
    res.json(toEventDto(events.getById(req.params.id)));
  });

  router.post('/', adminOnly, (req, res) => {
    const event = events.create(createEventSchema.parse(req.body));
    res.status(201).json(toEventDto(event));
  });

  router.put('/:id', adminOnly, (req, res) => {
    const event = events.update(req.params.id, updateEventSchema.parse(req.body));
    res.json(toEventDto(event));
  });

  router.post('/:id/add-seats', adminOnly, (req, res) => {
    const { seats } = addSeatsSchema.parse(req.body);
    res.json(toEventDto(events.addSeats(req.params.id as string, seats)));
  });

  router.delete('/:id', adminOnly, (req, res) => {
    events.delete(req.params.id);
    res.status(204).end();
  });

  return router;
}
