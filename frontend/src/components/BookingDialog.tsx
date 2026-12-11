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
        <div className="rounded-2xl bg-white/5 p-4 text-sm text-slate-300">
          <div>{formatDateTime(event.startsAt)}</div>
          <div className="text-slate-400">{event.venue}</div>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-slate-300">
            Tickets <span className="text-slate-500">(max {max})</span>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Remove a ticket"
              disabled={tickets <= 1}
              onClick={() => setTickets((t) => clamp(t - 1))}
              className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/15 disabled:opacity-40"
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
              className="w-16 rounded-xl border border-white/10 bg-slate-950 py-2 text-center text-lg font-semibold text-white outline-none focus:border-fuchsia-400"
            />
            <button
              type="button"
              aria-label="Add a ticket"
              disabled={tickets >= max}
              onClick={() => setTickets((t) => clamp(t + 1))}
              className="rounded-xl bg-white/10 p-2 text-white transition hover:bg-white/15 disabled:opacity-40"
            >
              <Plus className="size-4" aria-hidden />
            </button>
          </div>
        </div>

        <div className="flex items-baseline justify-between border-t border-white/10 pt-4">
          <span className="text-sm text-slate-400">
            {tickets} × {formatPrice(event.price)}
          </span>
          <span data-testid="booking-total" className="text-2xl font-bold text-white">
            {formatPrice(event.price * tickets)}
          </span>
        </div>

        <ErrorMessage message={error} />

        <div className="flex justify-end gap-3">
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
