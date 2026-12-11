import type { TicketEvent } from '../api/types';

const DAY = 864e5;
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'long' });
const monthYearFormat = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' });

/** Label for when an event happens, relative to now: "This week", "Next week", then by month. */
export function whenLabel(iso: string, now: Date): string {
  const date = new Date(iso);
  const days = (date.getTime() - now.getTime()) / DAY;
  if (days < 7) return 'This week';
  if (days < 14) return 'Next week';
  return date.getFullYear() === now.getFullYear() ? monthFormat.format(date) : monthYearFormat.format(date);
}

/** Groups events (already sorted by start time) under their "when" label, keeping the order. */
export function groupByWhen(events: TicketEvent[], now = new Date()): { label: string; events: TicketEvent[] }[] {
  const groups: { label: string; events: TicketEvent[] }[] = [];
  for (const event of events) {
    const label = whenLabel(event.startsAt, now);
    const last = groups.at(-1);
    if (last?.label === label) last.events.push(event);
    else groups.push({ label, events: [event] });
  }
  return groups;
}
