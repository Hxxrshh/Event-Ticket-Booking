import { Armchair, Clock, MapPin, Ticket } from 'lucide-react';
import type { ReactNode } from 'react';
import type { TicketEvent } from '../api/types';
import { bookingBlockReason } from '../lib/eventRules';
import { dateBadge, formatDate, formatPrice, formatTime } from '../lib/format';
import { CategoryBadge, categoryStyles } from './CategoryBadge';
import { Button } from './ui';

interface EventCardProps {
  event: TicketEvent;
  /** Injected for deterministic tests; defaults to the real current time. */
  now?: Date;
  /** Omit to hide the Book button (e.g. on the admin screen). */
  onBook?: (event: TicketEvent) => void;
  adminActions?: ReactNode;
}

function seatsLabel(seats: number): { text: string; tone: string } {
  if (seats === 0) return { text: 'Sold out', tone: 'text-rose-300' };
  if (seats <= 10) return { text: `Only ${seats} seats left`, tone: 'text-amber-300' };
  return { text: `${seats} seats left`, tone: 'text-slate-300' };
}

export function EventCard({ event, now, onBook, adminActions }: EventCardProps) {
  const blockReason = bookingBlockReason(event, now);
  const badge = dateBadge(event.startsAt);
  const seats = seatsLabel(event.seatsAvailable);

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] shadow-xl shadow-black/20 transition hover:-translate-y-0.5 hover:border-white/20">
      <div className={`relative h-28 bg-gradient-to-br ${categoryStyles[event.category].glow}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
        <div className="absolute left-4 top-4">
          <CategoryBadge category={event.category} />
        </div>
        <div className="absolute bottom-0 right-4 translate-y-1/2 rounded-2xl border border-white/15 bg-slate-950/90 px-3 py-2 text-center shadow-lg">
          <div className="text-xl font-bold leading-none text-white">{badge.day}</div>
          <div className="mt-0.5 text-[10px] font-semibold tracking-widest text-fuchsia-300">{badge.month}</div>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5 pt-6">
        <div>
          <h3 className="text-lg font-semibold leading-snug text-white">{event.name}</h3>
          <p className="mt-0.5 font-mono text-[11px] tracking-wide text-slate-500">{event.code}</p>
        </div>

        <ul className="space-y-1.5 text-sm text-slate-400">
          <li className="flex items-center gap-2">
            <Clock className="size-4 shrink-0 text-slate-500" aria-hidden />
            <span>
              {formatDate(event.startsAt)} · {formatTime(event.startsAt)}
            </span>
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0 text-slate-500" aria-hidden />
            <span>{event.venue}</span>
          </li>
          <li className={`flex items-center gap-2 ${seats.tone}`}>
            <Armchair className="size-4 shrink-0" aria-hidden />
            <span>{seats.text}</span>
          </li>
        </ul>

        {event.description && <p className="line-clamp-2 text-sm text-slate-400">{event.description}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/5 pt-4">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">From</div>
            <div className="text-lg font-bold text-white">{formatPrice(event.price)}</div>
          </div>
          {onBook && (
            <Button onClick={() => onBook(event)} disabled={blockReason !== null}>
              {!blockReason && <Ticket className="size-4" aria-hidden />}
              {blockReason ?? 'Book tickets'}
            </Button>
          )}
        </div>

        {adminActions && <div className="flex flex-wrap gap-2 border-t border-white/5 pt-4">{adminActions}</div>}
      </div>
    </article>
  );
}
