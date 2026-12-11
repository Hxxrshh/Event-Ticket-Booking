import { Ticket } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { Booking } from '../api/types';
import { Masthead } from '../components/Backdrop';
import { Barcode, bookingRef } from '../components/Barcode';
import { CategoryBadge } from '../components/CategoryBadge';
import { Perforation } from '../components/Perforation';
import { PosterArt } from '../components/PosterArt';
import { useToast } from '../components/Toast';
import { Button, ConfirmDialog, EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { canCancelBooking, hasStarted } from '../lib/eventRules';
import { formatDateTime, formatPrice, formatTime } from '../lib/format';
import { useResource } from '../lib/useResource';

function statusOf(booking: Booking): { label: string; className: string } {
  if (booking.status === 'cancelled')
    return { label: 'Cancelled', className: 'text-stop ring-stop' };
  if (hasStarted(booking.event))
    return { label: 'Attended', className: 'text-ink-soft ring-ink-soft' };
  return { label: 'Confirmed', className: 'text-go ring-go' };
}

const passDate = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

/** One field on a pass: a small label over its value. */
function PassField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd className="font-bold">{children}</dd>
    </div>
  );
}

/** Your bookings, shown as wallet passes with a barcode stub. */
export function MyBookingsPage() {
  const { notify } = useToast();
  const {
    data: bookings,
    error,
    setData: setBookings,
  } = useResource(() => api.bookings.mine(), 'my-bookings');
  const [toCancel, setToCancel] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirmCancel() {
    if (!toCancel) return;
    setBusy(true);
    try {
      const updated = await api.bookings.cancel(toCancel.id);
      setBookings(
        (all) => all?.map((b) => (b.id === updated.id ? { ...b, ...updated } : b)) ?? null,
      );
      notify(
        `Cancelled ${toCancel.tickets} ticket(s) for ${toCancel.event.name}. The seats are released.`,
      );
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Cancellation failed', 'error');
    } finally {
      setBusy(false);
      setToCancel(null);
    }
  }

  return (
    <>
      <Masthead className="py-10 sm:py-14">
        <header className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h1 className="text-7xl font-extrabold leading-[0.85] tracking-tight sm:text-8xl">
            My bookings
          </h1>
          <p className="max-w-xs text-lg font-semibold sm:pb-1">
            Newest first. You can cancel any time before doors open.
          </p>
        </header>
      </Masthead>

      <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6">
        <ErrorMessage message={error} />
        {!bookings && !error && <Spinner label="Loading your bookings" />}
        {bookings?.length === 0 && (
          <EmptyState icon={<Ticket className="size-7" />} title="No bookings yet">
            Pick something from{' '}
            <Link
              className="font-bold text-ink underline decoration-accent decoration-2 underline-offset-4"
              to="/"
            >
              what's on
            </Link>{' '}
            and your tickets will appear here.
          </EmptyState>
        )}
        {bookings?.map((booking) => {
          const status = statusOf(booking);
          const cancelled = booking.status === 'cancelled';
          return (
            <article
              key={booking.id}
              className="flex flex-col overflow-hidden rounded-xl bg-card ring-1 ring-line sm:flex-row"
            >
              <div className="relative h-28 shrink-0 sm:h-auto sm:w-40">
                <PosterArt
                  seed={booking.event.code}
                  category={booking.event.category}
                  faded={cancelled}
                  className="absolute inset-0 size-full"
                />
              </div>

              <div className={`flex-1 p-5 sm:p-6 ${cancelled ? 'text-ink-soft' : ''}`}>
                <CategoryBadge category={booking.event.category} />
                <h2 className="mt-1 text-4xl font-extrabold leading-[0.95] tracking-tight">
                  {booking.event.name}
                </h2>
                <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
                  <PassField label="Date">
                    {passDate.format(new Date(booking.event.startsAt))}
                  </PassField>
                  <PassField label="Doors">{formatTime(booking.event.startsAt)}</PassField>
                  <PassField label="Admits">
                    {booking.tickets} {booking.tickets === 1 ? 'person' : 'people'}
                  </PassField>
                  <div className="col-span-2 sm:col-span-3">
                    <PassField label="Venue">{booking.event.venue}</PassField>
                  </div>
                </dl>
              </div>

              <div className="sm:hidden">
                <Perforation />
              </div>
              <Perforation vertical />

              <div className="flex flex-col gap-3 p-5 sm:w-56 sm:shrink-0 sm:p-6">
                <span
                  className={`self-start rounded px-2 py-0.5 text-sm font-bold ring-2 ring-inset ${status.className}`}
                >
                  {status.label}
                </span>
                <div>
                  <div className="font-display text-4xl font-extrabold leading-none">
                    {formatPrice(booking.totalPrice)}
                  </div>
                  <div className="mt-1 text-sm text-ink-soft">
                    {booking.tickets} × {formatPrice(booking.unitPrice)}
                  </div>
                </div>
                <div className={cancelled ? 'text-line' : 'text-ink'}>
                  <Barcode value={booking.id} className="h-10 w-full" />
                  <div className="mt-1 text-sm text-ink-soft tabular-nums">
                    Ref {bookingRef(booking.id)}, booked {formatDateTime(booking.bookedAt)}
                  </div>
                </div>
                {canCancelBooking(booking) && (
                  <Button
                    variant="secondary"
                    className="mt-auto w-full"
                    onClick={() => setToCancel(booking)}
                  >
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
              Your {toCancel.tickets} ticket(s) for{' '}
              <strong className="text-ink">{toCancel.event.name}</strong> will be released for
              others to book. This can't be undone.
            </>
          }
          confirmLabel="Yes, cancel"
          cancelLabel="Keep booking"
          busy={busy}
          onConfirm={confirmCancel}
          onClose={() => setToCancel(null)}
        />
      )}
    </>
  );
}
