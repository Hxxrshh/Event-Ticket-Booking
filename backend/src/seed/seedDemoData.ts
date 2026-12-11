import type { Container } from '../container.js';
import type { EventCategory } from '../modules/events/Event.js';

const DAY_MS = 24 * 60 * 60 * 1000;

interface DemoEvent {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  inDays: number;
  hourUtc: number;
  price: number;
  seatsAvailable: number;
}

const DEMO_EVENTS: DemoEvent[] = [
  { code: 'NEON-NIGHTS', name: 'Neon Nights Live', venue: 'Skyline Arena, Mumbai', category: 'concert', description: 'An electro-pop night with a full light show.', inDays: 6, hourUtc: 14, price: 1499, seatsAvailable: 250 },
  { code: 'DEVCONF-26', name: 'DevConf India', venue: 'Bangalore International Centre', category: 'conference', description: 'Two tracks of talks on cloud, AI and developer experience.', inDays: 12, hourUtc: 4, price: 2999, seatsAvailable: 400 },
  { code: 'DERBY-FINAL', name: 'City Derby Final', venue: 'Salt Lake Stadium, Kolkata', category: 'sports', description: 'The season decider under the lights.', inDays: 9, hourUtc: 13, price: 799, seatsAvailable: 1200 },
  { code: 'HAMLET-REV', name: 'Hamlet, Reimagined', venue: 'Prithvi Theatre, Mumbai', category: 'theatre', description: 'A modern staging of the classic tragedy.', inDays: 3, hourUtc: 13, price: 650, seatsAvailable: 4 },
  { code: 'LAUGH-RIOT', name: 'Laugh Riot Open Mic', venue: 'The Habitat, Delhi', category: 'comedy', description: 'Fresh voices, new sets, zero filters.', inDays: 2, hourUtc: 15, price: 399, seatsAvailable: 0 },
  { code: 'MONSOON-FEST', name: 'Monsoon Music Festival', venue: 'Mahalaxmi Lawns, Pune', category: 'festival', description: 'Three stages, food trucks and an all-day line-up.', inDays: 25, hourUtc: 6, price: 2499, seatsAvailable: 3000 },
  { code: 'JAZZ-TERRACE', name: 'Jazz on the Terrace', venue: 'Blue Frog, Hyderabad', category: 'concert', description: 'An intimate evening of standards and originals.', inDays: 18, hourUtc: 14, price: 999, seatsAvailable: 80 },
  { code: 'AI-SUMMIT', name: 'Applied AI Summit', venue: 'HICC, Hyderabad', category: 'conference', description: 'Case studies from teams shipping AI to production.', inDays: 40, hourUtc: 4, price: 4999, seatsAvailable: 600 },
];

export interface SeedOptions {
  admin?: { name: string; email: string; password: string };
  withDemoEvents?: boolean;
}

/**
 * Idempotent seeding: ensures the admin account exists and, when the catalogue
 * is empty, adds demo events dated relative to "now" so they are always upcoming.
 */
export async function seedDemoData(container: Container, options: SeedOptions): Promise<{ eventsCreated: number }> {
  if (options.admin) {
    await container.authService.ensureAdmin(options.admin);
  }
  if (!options.withDemoEvents) return { eventsCreated: 0 };

  const now = container.clock.now();
  const existing = container.eventService.search({ includePast: true });
  if (existing.length > 0) return { eventsCreated: 0 };

  for (const demo of DEMO_EVENTS) {
    const day = new Date(now.getTime() + demo.inDays * DAY_MS);
    day.setUTCHours(demo.hourUtc, 0, 0, 0);
    container.eventService.create({
      code: demo.code,
      name: demo.name,
      venue: demo.venue,
      category: demo.category,
      description: demo.description,
      startsAt: day.toISOString(),
      price: demo.price,
      seatsAvailable: demo.seatsAvailable,
    });
  }
  return { eventsCreated: DEMO_EVENTS.length };
}
