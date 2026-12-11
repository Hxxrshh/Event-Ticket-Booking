import { z } from 'zod';
import { EVENT_CATEGORIES } from './Event.js';

/** Accepts any ISO-8601 date-time with an offset and normalises it to UTC `toISOString()` form. */
export const isoDateTime = z.iso
  .datetime({ offset: true, error: 'Must be an ISO-8601 date-time, e.g. 2030-05-01T19:30:00Z' })
  .transform((value) => new Date(value).toISOString());

const hasAtMostTwoDecimals = (value: number) => Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

export const money = z
  .number({ error: 'Price must be a number' })
  .min(0, 'Price cannot be negative')
  .max(1_000_000, 'Price is too large')
  .refine(hasAtMostTwoDecimals, 'Price can have at most two decimal places');

const eventFields = {
  code: z
    .string({ error: 'Event code is required' })
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{2,32}$/, 'Event code must be 2-32 letters, digits, "-" or "_"'),
  name: z.string({ error: 'Name is required' }).trim().min(1, 'Name is required').max(150),
  venue: z.string({ error: 'Venue is required' }).trim().min(1, 'Venue is required').max(150),
  category: z.enum(EVENT_CATEGORIES, {
    error: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
  }),
  description: z.string().trim().max(2000).optional(),
  startsAt: isoDateTime,
  price: money,
  seatsAvailable: z
    .number({ error: 'Seats available must be a number' })
    .int('Seats available must be a whole number')
    .min(0, 'Seats available cannot be negative')
    .max(1_000_000),
};

export const createEventSchema = z.object(eventFields);

export const updateEventSchema = z
  .object(eventFields)
  .partial()
  .refine((value) => Object.values(value).some((v) => v !== undefined), {
    error: 'Provide at least one field to update',
  });

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
