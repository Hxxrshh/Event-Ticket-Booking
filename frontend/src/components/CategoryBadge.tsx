import type { EventCategory } from '../api/types';

/**
 * Each category is printed in its own pair of risograph inks.
 * `text` is a darker shade that passes 4.5:1 on white, used for the label.
 */
export const categoryStyles: Record<EventCategory, { label: string; inks: [string, string]; text: string }> = {
  concert: { label: 'Concert', inks: ['#ff48b0', '#0078bf'], text: '#b0186e' },
  conference: { label: 'Conference', inks: ['#0078bf', '#ffe800'], text: '#005e96' },
  sports: { label: 'Sports', inks: ['#00a95c', '#ff6c2f'], text: '#0b7a47' },
  theatre: { label: 'Theatre', inks: ['#d7263d', '#ffe800'], text: '#b01e32' },
  comedy: { label: 'Comedy', inks: ['#ffe800', '#ff6c2f'], text: '#9a5b00' },
  festival: { label: 'Festival', inks: ['#00a95c', '#ff48b0'], text: '#0f6e6e' },
  other: { label: 'Other', inks: ['#8a8f98', '#0078bf'], text: '#4b5066' },
};

/** Two overlapping ink dots: a category's colours, as printed on its posters. */
export function InkSwatch({ category }: { category: EventCategory }) {
  const [a, b] = categoryStyles[category].inks;
  return (
    <span className="relative inline-block h-3 w-[18px] shrink-0" aria-hidden>
      <span className="absolute left-0 top-0 size-3 rounded-full" style={{ background: a }} />
      <span className="absolute left-1.5 top-0 size-3 rounded-full mix-blend-multiply" style={{ background: b }} />
    </span>
  );
}

export function CategoryBadge({ category }: { category: EventCategory }) {
  const style = categoryStyles[category];
  return (
    <span className="inline-flex items-center gap-2 text-sm font-bold" style={{ color: style.text }}>
      <InkSwatch category={category} />
      {style.label}
    </span>
  );
}
