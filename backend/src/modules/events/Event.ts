export const EVENT_CATEGORIES = [
  'concert',
  'conference',
  'sports',
  'theatre',
  'comedy',
  'festival',
  'other',
] as const;

export type EventCategory = (typeof EVENT_CATEGORIES)[number];

/** A persisted event. Money is kept in integer cents internally. */
export interface Event {
  id: string;
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  startsAt: string;
  priceCents: number;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
}

/** API representation: price is exposed in major units (e.g. 49.99). */
export interface EventDto extends Omit<Event, 'priceCents'> {
  price: number;
}

export function toEventDto({ priceCents, ...rest }: Event): EventDto {
  return { ...rest, price: priceCents / 100 };
}

export const toCents = (amount: number): number => Math.round(amount * 100);
