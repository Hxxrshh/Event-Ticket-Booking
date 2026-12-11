import { Clock, MapPin } from 'lucide-react';
import type { TicketEvent } from '../api/types';
import { bookingBlockReason } from '../lib/eventRules';
import { dateBadge, formatPrice, formatTime } from '../lib/format';
import { CategoryBadge, categoryStyles } from './CategoryBadge';
import { TicketShell } from './TicketShell';
import { Button } from './ui';

interface EventCardProps {
  event: TicketEvent;
  /** Injected for deterministic tests; defaults to the real current time. */
  now?: Date;
  onBook: (event: TicketEvent) => void;
}

/** Seat availability in the box office's own signal colours. */
function seatsLabel(seats: number): { text: string; tone: string } {
  if (seats === 0) return { text: 'Sold out', tone: 'text-stop' };
  if (seats <= 10) return { text: `Only ${seats} seats left`, tone: 'text-warn' };
  return { text: `${seats} seats left`, tone: 'text-go' };
}

/** An upcoming event, printed as a ticket with its date and price on the stub. */
export function EventCard({ event, now, onBook }: EventCardProps) {
  const blockReason = bookingBlockReason(event, now);
  const date = dateBadge(event.startsAt);
  const seats = seatsLabel(event.seatsAvailable);

  return (
    <TicketShell
      edge={categoryStyles[event.category].bar}
      stub={
        <>
          <div className="flex items-baseline gap-2 sm:block">
            <div className="text-sm text-ink-soft">{date.weekday}</div>
            <div className="font-display text-4xl font-bold leading-none tracking-tight">{date.day}</div>
            <div className="font-display text-lg font-semibold">{date.month}</div>
          </div>
          <div className="mt-auto font-display text-xl font-bold">{formatPrice(event.price)}</div>
          <Button onClick={() => onBook(event)} disabled={blockReason !== null} className="w-full">
            {blockReason ?? 'Book tickets'}
          </Button>
        </>
      }
    >
      <CategoryBadge category={event.category} />
      <h3 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight">{event.name}</h3>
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
      {event.description && <p className="mt-3 line-clamp-2 max-w-prose text-[0.95rem]">{event.description}</p>}
      <p className={`mt-3 flex items-center gap-2 text-sm font-semibold ${seats.tone}`}>
        <span className="size-2 rounded-full bg-current" aria-hidden />
        {seats.text}
      </p>
    </TicketShell>
  );
}
