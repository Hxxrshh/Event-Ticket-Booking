import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import { EVENT_CATEGORIES, type EventCategory, type EventInput, type TicketEvent } from '../api/types';
import { fromDateTimeLocal, toDateTimeLocal } from '../lib/format';
import { Button, ErrorMessage, Field, inputClass, Modal } from './ui';

interface FormState {
  code: string;
  name: string;
  venue: string;
  category: EventCategory;
  description: string;
  startsAt: string;
  price: string;
  seatsAvailable: string;
}

const toForm = (event?: TicketEvent): FormState => ({
  code: event?.code ?? '',
  name: event?.name ?? '',
  venue: event?.venue ?? '',
  category: event?.category ?? 'concert',
  description: event?.description ?? '',
  startsAt: event ? toDateTimeLocal(event.startsAt) : '',
  price: event ? String(event.price) : '',
  seatsAvailable: event ? String(event.seatsAvailable) : '',
});

function toInput(form: FormState): EventInput {
  return {
    code: form.code.trim(),
    name: form.name.trim(),
    venue: form.venue.trim(),
    category: form.category,
    description: form.description.trim(),
    startsAt: form.startsAt ? fromDateTimeLocal(form.startsAt) : '',
    price: Number(form.price),
    seatsAvailable: Number(form.seatsAvailable),
  };
}

/** Only send fields that changed, so editing e.g. the name of a past event doesn't re-validate its date. */
function changedFields(original: TicketEvent, next: EventInput): Partial<EventInput> {
  const changes: Partial<EventInput> = {};
  (Object.keys(next) as (keyof EventInput)[]).forEach((key) => {
    const before = key === 'startsAt' ? new Date(original.startsAt).toISOString() : original[key];
    if (next[key] !== before) (changes as Record<string, unknown>)[key] = next[key];
  });
  return changes;
}

interface EventFormDialogProps {
  event?: TicketEvent;
  onClose: () => void;
  onSubmit: (input: EventInput | Partial<EventInput>) => Promise<void>;
}

/** Create / edit form for admins. Server-side validation errors are shown verbatim. */
export function EventFormDialog({ event, onClose, onSubmit }: EventFormDialogProps) {
  const [form, setForm] = useState<FormState>(() => toForm(event));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof FormState) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    const input = toInput(form);
    const payload = event ? changedFields(event, input) : input;
    if (event && Object.keys(payload).length === 0) {
      onClose();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Saving failed');
      setBusy(false);
    }
  }

  return (
    <Modal title={event ? `Edit ${event.name}` : 'New event'} onClose={onClose} size="lg">
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
        <Field label="Event code" hint="Unique, e.g. ROCK-2030">
          {(id) => <input id={id} value={form.code} onChange={set('code')} className={`${inputClass} uppercase`} required />}
        </Field>
        <Field label="Category">
          {(id) => (
            <select id={id} value={form.category} onChange={set('category')} className={`${inputClass} capitalize`}>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          )}
        </Field>
        <div className="sm:col-span-2">
          <Field label="Name">{(id) => <input id={id} value={form.name} onChange={set('name')} className={inputClass} required />}</Field>
        </div>
        <div className="sm:col-span-2">
          <Field label="Venue">{(id) => <input id={id} value={form.venue} onChange={set('venue')} className={inputClass} required />}</Field>
        </div>
        <Field label="Date & time">
          {(id) => <input id={id} type="datetime-local" value={form.startsAt} onChange={set('startsAt')} className={inputClass} required />}
        </Field>
        <Field label="Ticket price (₹)">
          {(id) => <input id={id} type="number" min={0} step="0.01" value={form.price} onChange={set('price')} className={inputClass} required />}
        </Field>
        <Field label="Seats available">
          {(id) => <input id={id} type="number" min={0} step={1} value={form.seatsAvailable} onChange={set('seatsAvailable')} className={inputClass} required />}
        </Field>
        <div className="sm:col-span-2">
          <Field label="Description (optional)">
            {(id) => <textarea id={id} rows={3} value={form.description} onChange={set('description')} className={inputClass} />}
          </Field>
        </div>
        <div className="sm:col-span-2">
          <ErrorMessage message={error} />
        </div>
        <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            {event ? 'Save changes' : 'Create event'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
