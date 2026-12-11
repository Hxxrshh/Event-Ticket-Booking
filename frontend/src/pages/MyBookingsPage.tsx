import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { Booking } from '../api/types';
import { CategoryBadge } from '../components/CategoryBadge';
import { useToast } from '../components/Toast';
import { Button, ConfirmDialog, EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { canCancelBooking, hasStarted } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import { useResource } from '../lib/useResource';

function statusOf(booking: Booking): { label: string; className: string } {
  if (booking.status === 'cancelled') return { label: 'Cancelled', className: 'bg-rose-500/15 text-rose-200 ring-rose-400/30' };
  if (hasStarted(booking.event)) return { label: 'Completed', className: 'bg-slate-500/20 text-slate-300 ring-slate-400/30' };
  return { label: 'Confirmed', className: 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30' };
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
      notify(`Cancelled ${toCancel.tickets} ticket(s) for ${toCancel.event.name}`);
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Cancellation failed', 'error');
    } finally {
      setBusy(false);
      setToCancel(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-white">My Bookings</h1>
      <p className="mt-1 text-slate-400">Every ticket you've booked, newest first.</p>

      <div className="mt-8 space-y-4">
        <ErrorMessage message={error} />
        {!bookings && !error && <Spinner label="Loading your bookings" />}
        {bookings?.length === 0 && (
          <EmptyState icon={<Ticket className="size-6" />} title="No bookings yet">
            Find something you love on the{' '}
            <Link className="text-fuchsia-300 hover:underline" to="/">
              events page
            </Link>
            .
          </EmptyState>
        )}
        {bookings?.map((booking) => {
          const status = statusOf(booking);
          return (
            <article
              key={booking.id}
              className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.04] p-5 sm:flex-row sm:items-center"
            >
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={booking.event.category} />
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${status.className}`}>
                    {status.label}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-white">{booking.event.name}</h2>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4" aria-hidden /> {formatDateTime(booking.event.startsAt)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4" aria-hidden /> {booking.event.venue}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end sm:justify-center">
                <div className="text-right">
                  <div className="text-xl font-bold text-white">{formatPrice(booking.totalPrice)}</div>
                  <div className="text-xs text-slate-500">
                    {booking.tickets} × {formatPrice(booking.unitPrice)}
                  </div>
                </div>
                {canCancelBooking(booking) && (
                  <Button variant="secondary" onClick={() => setToCancel(booking)}>
                    Cancel booking
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {toCancel && (
        <ConfirmDialog
          title="Cancel this booking?"
          message={
            <>
              Your {toCancel.tickets} ticket(s) for <strong className="text-white">{toCancel.event.name}</strong> will be
              released. This cannot be undone.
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
