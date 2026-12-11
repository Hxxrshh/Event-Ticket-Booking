import { z } from 'zod';

const TICKETS_MESSAGE = 'Tickets must be a whole number of at least 1';

export const bookTicketsSchema = z.object({
  tickets: z.number({ error: TICKETS_MESSAGE }).int(TICKETS_MESSAGE).min(1, TICKETS_MESSAGE),
});

export type BookTicketsInput = z.infer<typeof bookTicketsSchema>;
