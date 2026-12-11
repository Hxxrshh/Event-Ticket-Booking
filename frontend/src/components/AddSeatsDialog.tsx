import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { TicketEvent } from '../api/types';
import { Button, ErrorMessage, Field, inputClass, Modal } from './ui';

/** Admin dialog for releasing extra seats on an event. */
export function AddSeatsDialog({
  event,
  onClose,
  onSubmit,
}: {
  event: TicketEvent;
  onClose: () => void;
  onSubmit: (seats: number) => Promise<void>;
}) {
  const [seats, setSeats] = useState('10');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit(Number(seats));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add seats');
      setBusy(false);
    }
  }

  return (
    <Modal title={`Add seats to ${event.name}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <p className="text-ink-soft">
          Currently <strong className="text-ink">{event.seatsAvailable}</strong> seats available.
        </p>
        <Field label="Seats to add">
          {(id) => (
            <input id={id} type="number" min={1} step={1} value={seats} onChange={(e) => setSeats(e.target.value)} className={inputClass} />
          )}
        </Field>
        <ErrorMessage message={error} />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
