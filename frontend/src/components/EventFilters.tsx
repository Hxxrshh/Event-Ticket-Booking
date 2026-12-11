import { Search, SlidersHorizontal } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { EVENT_CATEGORIES, type EventSearchFilters } from '../api/types';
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

/** Search box plus an expandable panel of advanced filters (venue, category, dates, price). */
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
    <form onSubmit={submit} role="search" className="rounded-3xl border border-white/10 bg-white/[0.04] p-4 shadow-xl shadow-black/20">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-500" aria-hidden />
          <input
            aria-label="Search by event name"
            placeholder="Search events…"
            value={filters.name}
            onChange={set('name')}
            className={`${inputClass} pl-10`}
          />
        </div>
        <select aria-label="Category" value={filters.category} onChange={set('category')} className={`${inputClass} sm:w-44`}>
          <option value="">All categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c} value={c} className="capitalize">
              {c[0]!.toUpperCase() + c.slice(1)}
            </option>
          ))}
        </select>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setExpanded((x) => !x)}
            aria-expanded={expanded}
            aria-label="More filters"
          >
            <SlidersHorizontal className="size-4" aria-hidden />
            <span className="sm:hidden lg:inline">Filters</span>
          </Button>
          <Button type="submit" className="flex-1 sm:flex-none">
            Search
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-3 border-t border-white/5 pt-4 sm:grid-cols-2 lg:grid-cols-5">
          <input aria-label="Venue" placeholder="Venue" value={filters.venue} onChange={set('venue')} className={inputClass} />
          <label className="text-xs text-slate-500">
            From
            <input type="date" aria-label="From date" value={filters.from} onChange={set('from')} className={`${inputClass} mt-1`} />
          </label>
          <label className="text-xs text-slate-500">
            To
            <input type="date" aria-label="To date" value={filters.to} onChange={set('to')} className={`${inputClass} mt-1`} />
          </label>
          <input type="number" min={0} aria-label="Minimum price" placeholder="Min price ₹" value={filters.minPrice} onChange={set('minPrice')} className={inputClass} />
          <input type="number" min={0} aria-label="Maximum price" placeholder="Max price ₹" value={filters.maxPrice} onChange={set('maxPrice')} className={inputClass} />
          <div className="sm:col-span-2 lg:col-span-5">
            <Button type="button" variant="ghost" onClick={reset}>
              Clear all filters
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
