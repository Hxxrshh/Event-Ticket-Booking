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
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <section className="mb-8">
        <p className="text-sm font-medium text-fuchsia-300">Hi {user?.name.split(' ')[0]} 👋</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-white sm:text-4xl">Discover upcoming events</h1>
        <p className="mt-2 max-w-2xl text-slate-400">Search by name, venue, category, date or price, then book in a couple of taps.</p>
      </section>

      <EventFilters onSearch={(f) => setFilters({ ...f })} onReset={() => setFilters(null)} />

      <div className="mt-8">
        <ErrorMessage message={error} />
        {events === null && !error && <Spinner label="Loading events" />}
        {events?.length === 0 && (
          <EmptyState icon={<CalendarDays className="size-6" />} title="No events found">
            {filters ? 'Try widening your filters.' : 'Check back soon. New events are added all the time.'}
          </EmptyState>
        )}
        {events && events.length > 0 && (
          <>
            <p className="mb-4 text-sm text-slate-500">
              {events.length} event{events.length === 1 ? '' : 's'}
            </p>
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} onBook={setBooking} />
              ))}
            </div>
          </>
        )}
      </div>

      {booking && <BookingDialog event={booking} onClose={() => setBooking(null)} onConfirm={confirmBooking} />}
    </div>
  );
}
