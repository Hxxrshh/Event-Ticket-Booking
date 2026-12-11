import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { api } from '../api/endpoints';
import type { EventSearchFilters, TicketEvent } from '../api/types';
import { useAuth } from '../auth/AuthContext';
import { Masthead } from '../components/Backdrop';
import { BookingDialog } from '../components/BookingDialog';
import { EventCard } from '../components/EventCard';
import { EventFilters, hasActiveFilters } from '../components/EventFilters';
import { useToast } from '../components/Toast';
import { EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { bookingBlockReason } from '../lib/eventRules';
import { formatPrice } from '../lib/format';
import { groupByWhen } from '../lib/groupByWhen';
import { useResource } from '../lib/useResource';

export function EventsPage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const [filters, setFilters] = useState<EventSearchFilters | null>(null);
  const [booking, setBooking] = useState<TicketEvent | null>(null);

  const searching = filters !== null && hasActiveFilters(filters);
  const {
    data: events,
    error,
    reload,
  } = useResource(
    () => (searching ? api.events.search(filters) : api.events.list()),
    JSON.stringify(filters),
  );

  async function confirmBooking(tickets: number) {
    if (!booking) return;
    const result = await api.bookings.book(booking.id, tickets);
    notify(
      `Booked ${result.tickets} ticket(s) for ${result.event.name}. Total ${formatPrice(result.totalPrice)}`,
    );
    setBooking(null);
    reload();
  }

  // The big poster goes to the first event that can still be booked.
  const leadId = events?.find((event) => bookingBlockReason(event) === null)?.id;

  return (
    <>
      <Masthead className="py-10 sm:py-14">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h1 className="text-7xl font-extrabold leading-[0.85] tracking-tight sm:text-9xl">
            What's on
          </h1>
          <p className="max-w-sm text-lg font-semibold sm:pb-2">
            Hi {user?.name.split(' ')[0]}. Find a night out by name, type, venue, date or budget,
            then book your seats.
          </p>
        </header>
        <EventFilters onSearch={(f) => setFilters({ ...f })} onReset={() => setFilters(null)} />
      </Masthead>

      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-label="Events">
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
            <p className="mb-2 font-bold text-ink-soft">
              {events.length} event{events.length === 1 ? '' : 's'}
            </p>
            {groupByWhen(events).map((group) => (
              <div key={group.label} className="mb-12">
                <h2 className="mb-5 flex items-baseline gap-4 text-4xl font-extrabold tracking-tight">
                  {group.label}
                  <span className="h-0.5 flex-1 translate-y-[-0.3rem] bg-ink" aria-hidden />
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {group.events.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      lead={event.id === leadId}
                      onBook={setBooking}
                    />
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
      </section>

      {booking && (
        <BookingDialog
          event={booking}
          onClose={() => setBooking(null)}
          onConfirm={confirmBooking}
        />
      )}
    </>
  );
}
