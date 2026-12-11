const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
});

export const formatPrice = (amount: number) => (amount === 0 ? 'Free' : currency.format(amount));

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short' });

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatTime = (iso: string) => timeFormat.format(new Date(iso));
export const formatDateTime = (iso: string) => `${formatDate(iso)} · ${formatTime(iso)}`;

/** Parts used by the calendar-style date badge on event cards. */
export const dateBadge = (iso: string) => {
  const date = new Date(iso);
  return { day: String(date.getDate()), month: monthFormat.format(date).toUpperCase() };
};

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO instant -> value for <input type="datetime-local"> (in the browser's time zone). */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value (local time) -> ISO instant in UTC. */
export const fromDateTimeLocal = (local: string) => new Date(local).toISOString();
