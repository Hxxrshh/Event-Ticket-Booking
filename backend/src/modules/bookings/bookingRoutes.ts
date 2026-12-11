import { Router, type RequestHandler } from 'express';
import { currentUser } from '../../http/middleware/authenticate.js';
import { toBookingDto } from './Booking.js';
import { bookTicketsSchema } from './bookingSchemas.js';
import type { BookingService } from './BookingService.js';

/**
 * HTTP adapter for bookings, mounted at /api. Authentication is applied per
 * route so unknown /api paths still fall through to the 404 handler.
 */
export function bookingRoutes(bookings: BookingService, authenticate: RequestHandler): Router {
  const router = Router();

  router.post('/events/:id/book', authenticate, (req, res) => {
    const { tickets } = bookTicketsSchema.parse(req.body);
    const booking = bookings.book(currentUser(req).id, req.params.id as string, tickets);
    res.status(201).json(toBookingDto(booking));
  });

  router.get('/bookings/me', authenticate, (req, res) => {
    res.json(bookings.listForUser(currentUser(req).id).map(toBookingDto));
  });

  router.post('/bookings/:id/cancel', authenticate, (req, res) => {
    const booking = bookings.cancel(currentUser(req).id, req.params.id as string);
    res.json(toBookingDto(booking));
  });

  return router;
}
