import { Search, SlidersHorizontal } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EVENT_CATEGORIES, type EventCategory, type EventSearchFilters } from '../api/types';
import { categoryStyles, InkSwatch } from './CategoryBadge';
import { Button, inputClass } from './ui';

export const EMPTY_FILTERS: EventSearchFilters = {
  name: '',
  venue: '',
  category: '',
  from: '',
  to: '',
  minPrice: '',
  maxPrice: '',
};

export const hasActiveFilters = (filters: EventSearchFilters) =>
  Object.values(filters).some((value) => value !== undefined && value !== '');

interface EventFiltersProps {
  onSearch: (filters: EventSearchFilters) => void;
  onReset: () => void;
}

const smallLabel = 'block text-sm font-bold text-ink-soft';

function chipClass(active: boolean) {
  return `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.95rem] font-bold ring-inset transition-colors ${
    active ? 'bg-ink text-paper ring-2 ring-ink' : 'bg-card text-ink ring-1 ring-ink/20 hover:ring-ink/60'
  }`;
}

/** Search box, category chips that apply straight away, and more filters on demand. */
export function EventFilters({ onSearch, onReset }: EventFiltersProps) {
  const [filters, setFilters] = useState<EventSearchFilters>(EMPTY_FILTERS);
  const [expanded, setExpanded] = useState(false);

  const set = (key: keyof EventSearchFilters) => (e: { target: { value: string } }) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch(filters);
  }

  function pickCategory(category: EventCategory | '') {
    const next = { ...filters, category };
    setFilters(next);
    onSearch(next);
  }

  function reset() {
    setFilters(EMPTY_FILTERS);
    onReset();
  }

  return (
    <form onSubmit={submit} role="search">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            aria-label="Search by event name"
            placeholder="Search by event name"
            value={filters.name}
            onChange={set('name')}
            className={`${inputClass} min-h-13 pl-12 text-base`}
          />
        </div>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setExpanded((x) => !x)}
            aria-expanded={expanded}
            aria-label="More filters"
            className="min-h-13"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            <span>More filters</span>
          </Button>
          <Button type="submit" className="min-h-13 flex-1 sm:flex-none sm:px-7">
            Search
          </Button>
        </div>
      </div>

      <div role="group" aria-label="Category" className="mt-4 flex gap-2 overflow-x-auto pb-1">
        <button type="button" aria-pressed={filters.category === ''} onClick={() => pickCategory('')} className={chipClass(filters.category === '')}>
          Everything
        </button>
        {EVENT_CATEGORIES.map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={filters.category === c}
            onClick={() => pickCategory(c)}
            className={`${chipClass(filters.category === c)} shrink-0`}
          >
            <InkSwatch category={c} />
            {categoryStyles[c].label}
          </button>
        ))}
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4 rounded-lg bg-card p-4 ring-1 ring-line sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
          <label className={smallLabel}>
            Venue or city
            <input aria-label="Venue" value={filters.venue} onChange={set('venue')} className={`${inputClass} mt-1`} />
          </label>
          <label className={smallLabel}>
            From
            <input type="date" aria-label="From date" value={filters.from} onChange={set('from')} className={`${inputClass} mt-1`} />
          </label>
          <label className={smallLabel}>
            To
            <input type="date" aria-label="To date" value={filters.to} onChange={set('to')} className={`${inputClass} mt-1`} />
          </label>
          <label className={smallLabel}>
            Min price (₹)
            <input type="number" min={0} aria-label="Minimum price" value={filters.minPrice} onChange={set('minPrice')} className={`${inputClass} mt-1`} />
          </label>
          <label className={smallLabel}>
            Max price (₹)
            <input type="number" min={0} aria-label="Maximum price" value={filters.maxPrice} onChange={set('maxPrice')} className={`${inputClass} mt-1`} />
          </label>
          <Button type="button" variant="ghost" onClick={reset}>
            Clear all filters
          </Button>
        </div>
      )}
    </form>
  );
}
