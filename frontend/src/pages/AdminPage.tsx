import { Armchair, CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { EventInput, TicketEvent } from '../api/types';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { Masthead } from '../components/Backdrop';
import { CategoryBadge } from '../components/CategoryBadge';
import { EventFormDialog } from '../components/EventFormDialog';
import { PosterArt } from '../components/PosterArt';
import { useToast } from '../components/Toast';
import { Button, ConfirmDialog, EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { hasStarted } from '../lib/eventRules';
import { formatDateTime, formatPrice } from '../lib/format';
import { useResource } from '../lib/useResource';

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; event: TicketEvent }
  | { kind: 'seats'; event: TicketEvent }
  | { kind: 'delete'; event: TicketEvent }
  | null;

function seatsTone(event: TicketEvent): string {
  if (event.seatsAvailable === 0) return 'text-stop';
  if (event.seatsAvailable <= 10) return 'text-warn';
  return 'text-go';
}

const iconButton =
  'inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-sm font-semibold text-ink ring-1 ring-inset ring-ink/20 hover:ring-ink/60';

/** Admin console: every event (past ones too) in a table, with create, edit, add seats and delete. */
export function AdminPage() {
  const { notify } = useToast();
  const {
    data: events,
    error,
    reload: load,
  } = useResource(() => api.events.search({ includePast: 'true' }), 'admin-events');
  const [dialog, setDialog] = useState<DialogState>(null);
  const [busy, setBusy] = useState(false);

  const close = () => setDialog(null);

  async function save(input: EventInput | Partial<EventInput>) {
    if (dialog?.kind === 'edit') {
      await api.events.update(dialog.event.id, input);
      notify('Event updated');
    } else {
      await api.events.create(input as EventInput);
      notify('Event created');
    }
    close();
    load();
  }

  async function addSeats(seats: number) {
    if (dialog?.kind !== 'seats') return;
    await api.events.addSeats(dialog.event.id, seats);
    notify(`Added ${seats} seats`);
    close();
    load();
  }

  async function remove() {
    if (dialog?.kind !== 'delete') return;
    setBusy(true);
    try {
      await api.events.remove(dialog.event.id);
      notify('Event deleted');
      load();
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    } finally {
      setBusy(false);
      close();
    }
  }

  return (
    <>
      <Masthead className="py-10 sm:py-14">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-7xl font-extrabold leading-[0.85] tracking-tight sm:text-8xl">
              Manage events
            </h1>
            <p className="mt-4 text-lg font-semibold">
              Every event, past ones included. Add seats to re-open a sold-out show.
            </p>
          </div>
          <Button
            onClick={() => setDialog({ kind: 'create' })}
            className="shadow-[3px_3px_0_var(--color-ink)]"
          >
            <Plus className="size-4" aria-hidden /> New event
          </Button>
        </div>
      </Masthead>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <ErrorMessage message={error} />
        {!events && !error && <Spinner label="Loading events" />}
        {events?.length === 0 && (
          <EmptyState icon={<CalendarPlus className="size-7" />} title="No events yet">
            Create the first one with New event.
          </EmptyState>
        )}
        {events && events.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-line bg-card">
            <table className="w-full min-w-[760px] text-left text-[0.95rem]">
              <thead className="border-b border-line text-sm text-ink-soft">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Event
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    When
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Price
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Seats left
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {events.map((event) => {
                  const past = hasStarted(event);
                  return (
                    <tr key={event.id} className={past ? 'text-ink-soft' : ''}>
                      <td className="px-4 py-3 align-top">
                        <div className="flex gap-4">
                          <PosterArt
                            seed={event.code}
                            category={event.category}
                            faded={past}
                            className="hidden size-16 shrink-0 rounded-md sm:block"
                          />
                          <div>
                            <CategoryBadge category={event.category} />
                            <div className="font-display text-2xl font-extrabold leading-none text-ink">
                              {event.name}
                            </div>
                            <div className="mt-1 text-sm text-ink-soft">
                              {event.venue}. Code {event.code}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 align-top">
                        {formatDateTime(event.startsAt)}
                        {past && <div className="text-sm">Already started</div>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right align-top font-semibold">
                        {formatPrice(event.price)}
                      </td>
                      <td
                        className={`px-4 py-3 text-right align-top font-display text-2xl font-extrabold ${seatsTone(event)}`}
                      >
                        {event.seatsAvailable === 0 ? 'Sold out' : event.seatsAvailable}
                      </td>
                      <td className="px-4 py-3 align-top">
                        <div className="flex justify-end gap-2">
                          <button
                            className={iconButton}
                            onClick={() => setDialog({ kind: 'edit', event })}
                          >
                            <Pencil className="size-4" aria-hidden /> Edit
                          </button>
                          <button
                            className={iconButton}
                            onClick={() => setDialog({ kind: 'seats', event })}
                          >
                            <Armchair className="size-4" aria-hidden /> Add seats
                          </button>
                          <button
                            className="grid size-11 place-items-center rounded-md text-stop hover:bg-stop/10"
                            aria-label={`Delete ${event.name}`}
                            onClick={() => setDialog({ kind: 'delete', event })}
                          >
                            <Trash2 className="size-4" aria-hidden />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {(dialog?.kind === 'create' || dialog?.kind === 'edit') && (
          <EventFormDialog
            event={dialog.kind === 'edit' ? dialog.event : undefined}
            onClose={close}
            onSubmit={save}
          />
        )}
        {dialog?.kind === 'seats' && (
          <AddSeatsDialog event={dialog.event} onClose={close} onSubmit={addSeats} />
        )}
        {dialog?.kind === 'delete' && (
          <ConfirmDialog
            title="Delete this event?"
            message={
              <>
                <strong className="text-ink">{dialog.event.name}</strong> and all of its bookings
                will be removed for good.
              </>
            }
            confirmLabel="Delete event"
            busy={busy}
            onConfirm={remove}
            onClose={close}
          />
        )}
      </div>
    </>
  );
}
