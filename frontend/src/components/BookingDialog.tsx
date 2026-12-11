import { Minus, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { TicketEvent } from '../api/types';
import { formatDateTime, formatPrice } from '../lib/format';
import { PosterArt } from './PosterArt';
import { Button, ErrorMessage, Modal } from './ui';

interface BookingDialogProps {
  event: TicketEvent;
  onClose: () => void;
  /** Performs the booking; a rejected promise keeps the dialog open with the error shown. */
  onConfirm: (tickets: number) => Promise<void>;
}

const MAX_PER_ORDER = 10;

const stepButton =
  'grid size-12 place-items-center rounded-full bg-ink text-paper transition-[background-color,transform] hover:bg-accent active:scale-95 disabled:bg-line disabled:text-ink-soft';

/** Lets the user choose how many tickets to book, with a live total. */
export function BookingDialog({ event, onClose, onConfirm }: BookingDialogProps) {
  const max = Math.max(1, Math.min(event.seatsAvailable, MAX_PER_ORDER));
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const clamp = (n: number) => Math.min(max, Math.max(1, Math.trunc(n) || 1));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onConfirm(tickets);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed, please try again.');
      setBusy(false);
    }
  }

  return (
    <Modal title={`Book ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-5">
        <div className="relative -mx-6 h-24 overflow-hidden">
          <PosterArt seed={event.code} category={event.category} className="absolute inset-0 size-full" />
        </div>
        <div>
          <div className="font-semibold">{formatDateTime(event.startsAt)}</div>
          <div className="text-ink-soft">{event.venue}</div>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-lg bg-paper p-4">
          <div>
            <div className="font-bold">Tickets</div>
            <div className="text-sm text-ink-soft">Up to {max} per booking</div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Remove a ticket"
              disabled={tickets <= 1}
              onClick={() => setTickets((t) => clamp(t - 1))}
              className={stepButton}
            >
              <Minus className="size-5" aria-hidden />
            </button>
            <input
              type="number"
              inputMode="numeric"
              aria-label="Number of tickets"
              min={1}
              max={max}
              value={tickets}
              onChange={(e) => setTickets(clamp(Number(e.target.value)))}
              className="h-12 w-16 bg-transparent text-center font-display text-4xl font-extrabold outline-none focus-visible:rounded-md focus-visible:ring-2 focus-visible:ring-accent/40"
            />
            <button
              type="button"
              aria-label="Add a ticket"
              disabled={tickets >= max}
              onClick={() => setTickets((t) => clamp(t + 1))}
              className={stepButton}
            >
              <Plus className="size-5" aria-hidden />
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-5">
          <span className="text-ink-soft">
            {tickets} × {formatPrice(event.price)}
          </span>
          <span data-testid="booking-total" className="font-display text-5xl font-extrabold leading-none">
            {formatPrice(event.price * tickets)}
          </span>
        </div>

        <ErrorMessage message={error} />

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Confirm booking
          </Button>
        </div>
      </form>
    </Modal>
  );
}
