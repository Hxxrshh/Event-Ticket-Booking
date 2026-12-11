import { between, seededRandom } from '../lib/seeded';

/** A decorative barcode generated from the booking id, as printed on a pass. */
export function Barcode({ value, className = '' }: { value: string; className?: string }) {
  const rand = seededRandom(value);
  const bars: { x: number; w: number }[] = [];
  let x = 0;
  while (x < 160) {
    const w = between(rand, 1, 3);
    bars.push({ x, w });
    x += w + between(rand, 1, 3);
  }
  return (
    <svg viewBox="0 0 160 40" preserveAspectRatio="none" className={className} aria-hidden focusable="false">
      {bars.map((bar) => (
        <rect key={bar.x} x={bar.x} y={0} width={bar.w} height={40} fill="currentColor" />
      ))}
    </svg>
  );
}

/** A short, human-readable reference for a booking. */
export const bookingRef = (id: string) => id.replace(/-/g, '').slice(0, 8).toUpperCase();
