import { Clock, MapPin } from 'lucide-react';
import type { TicketEvent } from '../api/types';
import { bookingBlockReason } from '../lib/eventRules';
import { dateBadge, formatPrice, formatTime } from '../lib/format';
import { CategoryBadge } from './CategoryBadge';
import { Perforation } from './Perforation';
import { PosterArt } from './PosterArt';
import { Button } from './ui';

interface EventCardProps {
  event: TicketEvent;
  /** Injected for deterministic tests; defaults to the real current time. */
  now?: Date;
  onBook: (event: TicketEvent) => void;
  /** The first event on the wall gets a bigger poster. */
  lead?: boolean;
}

/** Seat availability in the box office's own signal colours. */
function seatsLabel(seats: number): { text: string; tone: string } | null {
  if (seats === 0) return null; // the poster band and the button already say "Sold out"
  if (seats <= 10) return { text: `Only ${seats} seats left`, tone: 'text-warn' };
  return { text: `${seats} seats left`, tone: 'text-go' };
}

/** An upcoming event: a gig poster on top, a ticket stub below. */
export function EventCard({ event, now, onBook, lead = false }: EventCardProps) {
  const blockReason = bookingBlockReason(event, now);
  const date = dateBadge(event.startsAt);
  const seats = seatsLabel(event.seatsAvailable);
  const soldOut = event.seatsAvailable === 0;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-lg bg-card ring-1 ring-line ${
        lead ? 'md:col-span-2 lg:flex-row' : ''
      }`}
    >
      <div className={`relative overflow-hidden ${lead ? 'aspect-[4/3] lg:aspect-auto lg:w-[56%]' : 'aspect-[16/10]'}`}>
        <PosterArt seed={event.code} category={event.category} animate={lead} className="absolute inset-0 size-full" />
        <div className="absolute left-4 top-4 rounded-sm bg-card px-3 pb-1.5 pt-2 text-center leading-none shadow-[2px_2px_0_var(--color-ink)]">
          <div className="text-sm font-semibold text-ink-soft">{date.weekday}</div>
          <div className={`font-display font-extrabold ${lead ? 'text-6xl' : 'text-5xl'}`}>{date.day}</div>
          <div className="font-display text-xl font-bold">{date.month}</div>
        </div>
        {soldOut && (
          <div className="absolute inset-x-[-10%] bottom-[14%] -rotate-6 bg-ink py-1.5 text-center font-display text-3xl font-extrabold text-paper" aria-hidden>
            Sold out
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col">
        <div className={`flex-1 p-5 ${lead ? 'lg:p-8' : ''}`}>
          <CategoryBadge category={event.category} />
          <h3
            className={`mt-1 font-extrabold leading-[0.95] tracking-tight ${
              lead ? 'text-5xl lg:text-6xl' : 'text-[2rem]'
            }`}
          >
            {event.name}
          </h3>
          <ul className="mt-3 space-y-1 text-[0.95rem] text-ink-soft">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" aria-hidden />
              <span>{event.venue}</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" aria-hidden />
              <span>Doors {formatTime(event.startsAt)}</span>
            </li>
          </ul>
          {event.description && (
            <p className={`mt-3 max-w-prose text-[0.95rem] ${lead ? 'text-lg' : 'line-clamp-2'}`}>{event.description}</p>
          )}
        </div>

        <Perforation />
        <div className="flex items-center justify-between gap-4 p-5">
          <div>
            <div className="font-display text-3xl font-extrabold leading-none">{formatPrice(event.price)}</div>
            {seats && <div className={`mt-1 text-sm font-bold ${seats.tone}`}>{seats.text}</div>}
          </div>
          <Button onClick={() => onBook(event)} disabled={blockReason !== null}>
            {blockReason ?? 'Book tickets'}
          </Button>
        </div>
      </div>
    </article>
  );
}
