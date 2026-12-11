import type { EventCategory } from '../api/types';

/**
 * Flat screen-print inks, one per category. `bar` is the ticket's edge colour;
 * `text` is a darker shade of it that passes 4.5:1 on white.
 */
export const categoryStyles: Record<EventCategory, { label: string; bar: string; text: string }> = {
  concert: { label: 'Concert', bar: '#e4572e', text: '#b33a16' },
  conference: { label: 'Conference', bar: '#2e86ab', text: '#1f5f7a' },
  sports: { label: 'Sports', bar: '#0e9f6e', text: '#0b6e4c' },
  theatre: { label: 'Theatre', bar: '#a4133c', text: '#a4133c' },
  comedy: { label: 'Comedy', bar: '#f4a300', text: '#8a5a00' },
  festival: { label: 'Festival', bar: '#7fb800', text: '#4f7300' },
  other: { label: 'Other', bar: '#6b7280', text: '#4b5563' },
};

export function CategoryBadge({ category }: { category: EventCategory }) {
  const style = categoryStyles[category];
  return (
    <span className="inline-flex items-center gap-1.5 text-sm font-semibold" style={{ color: style.text }}>
      <span className="size-2.5 rounded-[2px]" style={{ background: style.bar }} aria-hidden />
      {style.label}
    </span>
  );
}
