import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api/endpoints';
import type { EventSearchFilters, TicketEvent } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { BookingDialog } from '../components/BookingDialog';
import { EventCard } from '../components/EventCard';
import { EventFilters, hasActiveFilters } from '../components/EventFilters';
import { useToast } from '../components/Toast';
import { EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { formatPrice } from '../lib/format';
import { useResource } from '../lib/useResource';

export function EventsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [filters, setFilters] = useState<EventSearchFilters | null>(null);
  const [booking, setBooking] = useState<TicketEvent | null>(null);

  const searching = filters !== null && hasActiveFilters(filters);
  const { data: events, error, reload } = useResource(
    () => (searching ? api.events.search(filters) : api.events.list()),
    JSON.stringify(filters),
  );

  async function confirmBooking(tickets: number) {
    if (!booking) return;
    const result = await api.bookings.book(booking.id, tickets);
    notify(`Booked ${result.tickets} ticket(s) for ${result.event.name}. Total ${formatPrice(result.totalPrice)}`);
    setBooking(null);
    reload();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <h1 className="text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">What's on</h1>
        <p className="mt-4 text-lg text-ink-soft">
          Hi {user?.name.split(' ')[0]}. Find a night out by name, venue, type, date or budget, then book your seats.
        </p>
      </header>

      <EventFilters onSearch={(f) => setFilters({ ...f })} onReset={() => setFilters(null)} />

      <section className="mt-8" aria-label="Events">
        <ErrorMessage message={error} />
        {events === null && !error && <Spinner label="Loading events" />}
        {events?.length === 0 && (
          <EmptyState icon={<CalendarDays className="size-7" />} title="No events match">
            {searching
              ? 'Try a wider date range or a higher budget, or clear the filters.'
              : 'New events are added every week. Check back soon.'}
          </EmptyState>
        )}
        {events && events.length > 0 && (
          <>
            <p className="mb-4 font-semibold text-ink-soft">
              {events.length} event{events.length === 1 ? '' : 's'}
            </p>
            <div className="grid gap-5 lg:grid-cols-2">
              {events.map((event) => (
                <EventCard key={event.id} event={event} onBook={setBooking} />
              ))}
            </div>
          </>
        )}
      </section>

      {booking && <BookingDialog event={booking} onClose={() => setBooking(null)} onConfirm={confirmBooking} />}
    </div>
  );
}
