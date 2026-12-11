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

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/**
 * A date range bound. A bare date (YYYY-MM-DD) means the whole UTC day:
 * `from` snaps to 00:00:00.000Z and `to` snaps to 23:59:59.999Z.
 */
const rangeBound = (edge: 'start' | 'end') =>
  z
    .string()
    .trim()
    .transform((value, ctx) => {
      const candidate = DATE_ONLY.test(value)
        ? `${value}T${edge === 'start' ? '00:00:00.000' : '23:59:59.999'}Z`
        : value;
      const parsed = isoDateTime.safeParse(candidate);
      if (!parsed.success) {
        ctx.addIssue({ code: 'custom', message: `"${value}" is not a valid date or ISO date-time` });
        return z.NEVER;
      }
      return parsed.data;
    });

const optionalText = z.string().trim().min(1).max(150).optional();
const priceBound = z.coerce
  .number({ error: 'Price bounds must be numbers' })
  .min(0, 'Price bounds cannot be negative')
  .optional();

/** Query-string filters for GET /api/events/search. All filters are optional and AND-ed. */
export const searchEventsSchema = z
  .object({
    name: optionalText,
    venue: optionalText,
    category: z
      .enum(EVENT_CATEGORIES, { error: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}` })
      .optional(),
    from: rangeBound('start').optional(),
    to: rangeBound('end').optional(),
    minPrice: priceBound,
    maxPrice: priceBound,
    includePast: z
      .enum(['true', 'false'])
      .optional()
      .transform((value) => value === 'true'),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    error: 'minPrice cannot be greater than maxPrice',
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    error: '"from" must be on or before "to"',
  });

const SEATS_MESSAGE = 'Seats must be a whole number of at least 1';

export const addSeatsSchema = z.object({
  seats: z
    .number({ error: SEATS_MESSAGE })
    .int(SEATS_MESSAGE)
    .min(1, SEATS_MESSAGE)
    .max(1_000_000, 'Cannot add more than 1,000,000 seats at once'),
});

export type SearchEventsQuery = z.infer<typeof searchEventsSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
