import type { EventCategory } from '../api/types';

/** Each category gets its own colour so the grid is easy to scan. */
export const categoryStyles: Record<EventCategory, { badge: string; glow: string }> = {
  concert: { badge: 'bg-fuchsia-500/15 text-fuchsia-200 ring-fuchsia-400/30', glow: 'from-fuchsia-500/40 to-violet-600/30' },
  conference: { badge: 'bg-sky-500/15 text-sky-200 ring-sky-400/30', glow: 'from-sky-500/40 to-indigo-600/30' },
  sports: { badge: 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30', glow: 'from-emerald-500/40 to-teal-600/30' },
  theatre: { badge: 'bg-amber-500/15 text-amber-200 ring-amber-400/30', glow: 'from-amber-500/40 to-rose-600/30' },
  comedy: { badge: 'bg-yellow-400/15 text-yellow-100 ring-yellow-300/30', glow: 'from-yellow-400/40 to-orange-600/30' },
  festival: { badge: 'bg-rose-500/15 text-rose-200 ring-rose-400/30', glow: 'from-rose-500/40 to-fuchsia-600/30' },
  other: { badge: 'bg-slate-500/20 text-slate-200 ring-slate-400/30', glow: 'from-slate-500/40 to-slate-700/30' },
};

export function CategoryBadge({ category }: { category: EventCategory }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ring-1 ring-inset ${categoryStyles[category].badge}`}
    >
      {category}
    </span>
  );
}
