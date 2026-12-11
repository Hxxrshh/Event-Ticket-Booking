import { Minus, Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { TicketEvent } from '../api/types';
import { formatDateTime, formatPrice } from '../lib/format';
import { Button, ErrorMessage, Modal } from './ui';

interface BookingDialogProps {
  event: TicketEvent;
  onClose: () => void;
  /** Performs the booking; a rejected promise keeps the dialog open with the error shown. */
  onConfirm: (tickets: number) => Promise<void>;
}

const MAX_PER_ORDER = 10;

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
        <div className="rounded-md border-l-4 border-marigold bg-paper p-4">
          <div>{formatDateTime(event.startsAt)}</div>
          <div className="text-ink-soft">{event.venue}</div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="font-semibold">
            Tickets <span className="font-normal text-ink-soft">(up to {max})</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Remove a ticket"
              disabled={tickets <= 1}
              onClick={() => setTickets((t) => clamp(t - 1))}
              className="grid size-11 place-items-center rounded-md text-ink ring-1 ring-inset ring-ink/25 transition-colors hover:ring-ink disabled:opacity-35"
            >
              <Minus className="size-4" aria-hidden />
            </button>
            <input
              type="number"
              aria-label="Number of tickets"
              min={1}
              max={max}
              value={tickets}
              onChange={(e) => setTickets(clamp(Number(e.target.value)))}
              className="h-11 w-16 rounded-md border border-ink/25 text-center font-display text-xl font-bold outline-none focus:border-ink focus:ring-2 focus:ring-marigold/60"
            />
            <button
              type="button"
              aria-label="Add a ticket"
              disabled={tickets >= max}
              onClick={() => setTickets((t) => clamp(t + 1))}
              className="grid size-11 place-items-center rounded-md text-ink ring-1 ring-inset ring-ink/25 transition-colors hover:ring-ink disabled:opacity-35"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between border-t-2 border-dashed border-line pt-4">
          <span className="text-ink-soft">
            {tickets} × {formatPrice(event.price)}
          </span>
          <span data-testid="booking-total" className="font-display text-3xl font-bold">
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
