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
const shortDateFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const timeFormat = new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' });
const monthFormat = new Intl.DateTimeFormat('en-IN', { month: 'short' });
const weekdayFormat = new Intl.DateTimeFormat('en-IN', { weekday: 'short' });

export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
export const formatTime = (iso: string) => timeFormat.format(new Date(iso));
/** e.g. "Thu, 17 Dec, 7:30 pm" */
export const formatDateTime = (iso: string) => `${shortDateFormat.format(new Date(iso))}, ${formatTime(iso)}`;

/** Parts printed on a ticket stub: weekday, day number and month. */
export const dateBadge = (iso: string) => {
  const date = new Date(iso);
  return {
    weekday: weekdayFormat.format(date),
    day: String(date.getDate()),
    month: monthFormat.format(date),
  };
};

const pad = (n: number) => String(n).padStart(2, '0');

/** ISO instant -> value for <input type="datetime-local"> (in the browser's time zone). */
export function toDateTimeLocal(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** <input type="datetime-local"> value (local time) -> ISO instant in UTC. */
export const fromDateTimeLocal = (local: string) => new Date(local).toISOString();
