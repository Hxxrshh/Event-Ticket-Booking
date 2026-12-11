import { Clock, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { Booking } from '../api/types';
import { CategoryBadge, categoryStyles } from '../components/CategoryBadge';
import { TicketShell } from '../components/TicketShell';
import { useToast } from '../components/Toast';
import { Button, ConfirmDialog, EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { canCancelBooking, hasStarted } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import { useResource } from '../lib/useResource';

function statusOf(booking: Booking): { label: string; className: string } {
  if (booking.status === 'cancelled') return { label: 'Cancelled', className: 'text-stop ring-stop' };
  if (hasStarted(booking.event)) return { label: 'Attended', className: 'text-ink-soft ring-ink-soft' };
  return { label: 'Confirmed', className: 'text-go ring-go' };
}

export function MyBookingsPage() {
  const { notify } = useToast();
  const { data: bookings, error, setData: setBookings } = useResource(() => api.bookings.mine(), 'my-bookings');
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmCancel() {
    if (!toCancel) return;
    setBusy(true);
    try {
      const updated = await api.bookings.cancel(toCancel.id);
      setBookings((all) => all?.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)) ?? null);
      notify(`Cancelled ${toCancel.tickets} ticket(s) for ${toCancel.event.name}. The seats are released.`);
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Cancellation failed', 'error');
    } finally {
      setBusy(false);
      setToCancel(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-6xl">My bookings</h1>
      <p className="mt-4 text-lg text-ink-soft">Your tickets, newest first. You can cancel any time before doors open.</p>

      <div className="mt-8 space-y-5">
        <ErrorMessage message={error} />
        {!bookings && !error && <Spinner label="Loading your bookings" />}
        {bookings?.length === 0 && (
          <EmptyState icon={<Ticket className="size-7" />} title="No bookings yet">
            Pick something from{' '}
            <Link className="font-semibold text-ink underline decoration-marigold decoration-2 underline-offset-4" to="/">
              what's on
            </Link>{' '}
            and your tickets will appear here.
          </EmptyState>
        )}
        {bookings?.map((booking) => {
          const status = statusOf(booking);
          return (
            <TicketShell
              key={booking.id}
              edge={categoryStyles[booking.event.category].bar}
              muted={booking.status === 'cancelled'}
              stub={
                <>
                  <span className={`self-start rounded px-2 py-0.5 text-sm font-bold ring-2 ring-inset ${status.className}`}>
                    {status.label}
                  </span>
                  <div>
                    <div className="font-display text-2xl font-bold">{formatPrice(booking.totalPrice)}</div>
                    <div className="text-sm text-ink-soft">
                      {booking.tickets} × {formatPrice(booking.unitPrice)}
                    </div>
                  </div>
                  {canCancelBooking(booking) && (
                    <Button variant="secondary" className="mt-auto w-full" onClick={() => setToCancel(booking)}>
                      Cancel booking
                    </Button>
                  )}
                </>
              }
            >
              <CategoryBadge category={booking.event.category} />
              <h2 className="mt-1.5 text-2xl font-bold leading-tight tracking-tight">{booking.event.name}</h2>
              <ul className="mt-3 space-y-1 text-[0.95rem] text-ink-soft">
                <li className="flex items-center gap-2">
                  <Clock className="size-4 shrink-0" aria-hidden /> {formatDateTime(booking.event.startsAt)}
                </li>
                <li className="flex items-center gap-2">
                  <MapPin className="size-4 shrink-0" aria-hidden /> {booking.event.venue}
                </li>
              </ul>
              <p className="mt-3 text-sm text-ink-soft">
                {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'}, booked {formatDateTime(booking.bookedAt)}
              </p>
            </TicketShell>
          );
        })}
      </div>

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={
            <>
              Your {toCancel.tickets} ticket(s) for <strong className="text-ink">{toCancel.event.name}</strong> will be
              released for others to book. This can't be undone.
            </>
          }
          confirmLabel="Yes, cancel"
          cancelLabel="Keep booking"
          busy={busy}
          onConfirm={confirmCancel}
          onClose={() => setToCancel(null)}
        />
      )}
    </div>
  );
}
