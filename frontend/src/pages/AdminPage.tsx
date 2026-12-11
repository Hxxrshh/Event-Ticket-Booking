import { Armchair, CalendarPlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { ApiError } from '../api/client';
import { api } from '../api/endpoints';
import type { EventInput, TicketEvent } from '../api/types';
import { AddSeatsDialog } from '../components/AddSeatsDialog';
import { EventCard } from '../components/EventCard';
import { EventFormDialog } from '../components/EventFormDialog';
import { useToast } from '../components/Toast';
import { Button, ConfirmDialog, EmptyState, ErrorMessage, Spinner } from '../components/ui';
import { useResource } from '../lib/useResource';

type DialogState =
  | { kind: 'create' }
  | { kind: 'edit'; event: TicketEvent }
  | { kind: 'seats'; event: TicketEvent }
  | { kind: 'delete'; event: TicketEvent }
  | null;

/** Admin console: every event (past included) with create, edit, add-seats and delete. */
export function AdminPage() {
  const { notify } = useToast();
  const { data: events, error, reload: load } = useResource(
    () => api.events.search({ includePast: 'true' }),
    'admin-events',
  );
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
    await load();
  }

  async function addSeats(seats: number) {
    if (dialog?.kind !== 'seats') return;
    await api.events.addSeats(dialog.event.id, seats);
    notify(`Added ${seats} seats`);
    close();
    await load();
  }

  async function remove() {
    if (dialog?.kind !== 'delete') return;
    setBusy(true);
    try {
      await api.events.remove(dialog.event.id);
      notify('Event deleted');
      await load();
    } catch (err) {
      notify(err instanceof ApiError ? err.message : 'Delete failed', 'error');
    } finally {
      setBusy(false);
      close();
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Manage events</h1>
          <p className="mt-1 text-slate-400">Create, edit and delete events, and add seats.</p>
        </div>
        <Button onClick={() => setDialog({ kind: 'create' })}>
          <Plus className="size-4" aria-hidden /> New event
        </Button>
      </div>

      <ErrorMessage message={error} />
      {!events && !error && <Spinner label="Loading events" />}
      {events?.length === 0 && (
        <EmptyState icon={<CalendarPlus className="size-6" />} title="No events yet">
          Create the first one with "New event".
        </EmptyState>
      )}
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {events?.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            adminActions={
              <>
                <Button variant="secondary" className="flex-1" onClick={() => setDialog({ kind: 'edit', event })}>
                  <Pencil className="size-4" aria-hidden /> Edit
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => setDialog({ kind: 'seats', event })}>
                  <Armchair className="size-4" aria-hidden /> Add seats
                </Button>
                <Button variant="ghost" aria-label={`Delete ${event.name}`} onClick={() => setDialog({ kind: 'delete', event })}>
                  <Trash2 className="size-4 text-rose-300" aria-hidden />
                </Button>
              </>
            }
          />
        ))}
      </div>

      {(dialog?.kind === 'create' || dialog?.kind === 'edit') && (
        <EventFormDialog event={dialog.kind === 'edit' ? dialog.event : undefined} onClose={close} onSubmit={save} />
      )}
      {dialog?.kind === 'seats' && <AddSeatsDialog event={dialog.event} onClose={close} onSubmit={addSeats} />}
      {dialog?.kind === 'delete' && (
        <ConfirmDialog
          title="Delete this event?"
          message={
            <>
              <strong className="text-white">{dialog.event.name}</strong> and all of its bookings will be permanently removed.
            </>
          }
          confirmLabel="Delete event"
          busy={busy}
          onConfirm={remove}
          onClose={close}
        />
      )}
    </div>
  );
}
