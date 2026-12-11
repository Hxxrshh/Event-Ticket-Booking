import { Search, SlidersHorizontal } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EVENT_CATEGORIES, type EventSearchFilters } from '../api/types';
import { categoryStyles } from './CategoryBadge';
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

const smallLabel = 'block text-sm font-semibold text-ink-soft';

/** Search box plus an expandable row of filters: venue, dates and budget. */
export function EventFilters({ onSearch, onReset }: EventFiltersProps) {
  const [filters, setFilters] = useState<EventSearchFilters>(EMPTY_FILTERS);
  const [expanded, setExpanded] = useState(false);

  const set = (key: keyof EventSearchFilters) => (e: { target: { value: string } }) =>
    setFilters((f) => ({ ...f, [key]: e.target.value }));

  function submit(e: FormEvent) {
    e.preventDefault();
    onSearch(filters);
  }

  function reset() {
    setFilters(EMPTY_FILTERS);
    onReset();
  }

  return (
    <form onSubmit={submit} role="search" className="rounded-lg border border-line bg-card p-3 sm:p-4">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-soft" aria-hidden />
          <input
            aria-label="Search by event name"
            placeholder="Search by event name"
            value={filters.name}
            onChange={set('name')}
            className={`${inputClass} pl-10`}
          />
        </div>
        <select aria-label="Category" value={filters.category} onChange={set('category')} className={`${inputClass} md:w-48`}>
          <option value="">Any type of event</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {categoryStyles[c].label}
            </option>
          ))}
        </select>
        <div className="flex gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setExpanded((x) => !x)}
            aria-expanded={expanded}
            aria-label="More filters"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            <span className="md:hidden lg:inline">More filters</span>
          </Button>
          <Button type="submit" className="flex-1 md:flex-none md:px-6">
            Search
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-4 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto] lg:items-end">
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
