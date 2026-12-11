import { useId, type ReactNode } from 'react';
import type { EventCategory } from '../api/types';
import { between, seededRandom } from '../lib/seeded';
import { categoryStyles } from './CategoryBadge';

interface PosterArtProps {
  /** Same seed, same poster: we use the event code. */
  seed: string;
  category: EventCategory;
  /** Plays the one-time "ink going down" entrance (only on the lead poster). */
  animate?: boolean;
  /** Prints in grey, e.g. for a cancelled booking. */
  faded?: boolean;
  className?: string;
}

const W = 400;
const H = 300;

type Composition = (rand: () => number) => { first: ReactNode; second: ReactNode };

/** Four poster layouts, in the spirit of two-colour screen-printed gig posters. */
const compositions: Composition[] = [
  // Orbit: two big overlapping discs
  (rand) => ({
    first: <circle cx={between(rand, 120, 200)} cy={between(rand, 120, 180)} r={between(rand, 110, 140)} />,
    second: <circle cx={between(rand, 220, 300)} cy={between(rand, 110, 190)} r={between(rand, 80, 115)} />,
  }),
  // Sunrise: a half sun on the horizon under a band of stripes
  (rand) => {
    const r = between(rand, 130, 170);
    const cx = between(rand, 150, 250);
    return {
      first: <path d={`M ${cx - r} ${H} A ${r} ${r} 0 0 1 ${cx + r} ${H} Z`} />,
      second: (
        <g>
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={0} y={24 + i * 22} width={W} height={11} />
          ))}
        </g>
      ),
    };
  },
  // Stack: crossing slabs, like bold shapes on a festival poster
  (rand) => ({
    first: (
      <g>
        <rect x={-60} y={between(rand, 60, 110)} width={W + 120} height={between(rand, 70, 90)} transform={`rotate(${between(rand, -18, -8)} 200 150)`} />
        <rect x={-60} y={between(rand, 190, 230)} width={W + 120} height={between(rand, 40, 60)} transform={`rotate(${between(rand, -18, -8)} 200 150)`} />
      </g>
    ),
    second: (
      <rect x={between(rand, 150, 230)} y={-40} width={between(rand, 80, 110)} height={H + 80} transform={`rotate(${between(rand, 8, 20)} 200 150)`} />
    ),
  }),
  // Halftone: a field of dots under a big triangle
  (rand) => {
    const peak = between(rand, 120, 280);
    return {
      first: <path d={`M ${peak} ${between(rand, 20, 60)} L ${W + 20} ${H} L ${-20} ${H} Z`} />,
      second: (
        <g>
          {Array.from({ length: 9 * 12 }, (_, i) => (
            <circle key={i} cx={18 + (i % 12) * 34} cy={18 + Math.floor(i / 12) * 34} r={7} />
          ))}
        </g>
      ),
    };
  },
];

/**
 * Generated poster artwork for an event: two inks of the event's category,
 * overprinted (multiply) and slightly off-register, with paper grain on top.
 */
export function PosterArt({ seed, category, animate = false, faded = false, className = '' }: PosterArtProps) {
  const grainId = `grain-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const rand = seededRandom(seed);
  const composition = compositions[Math.floor(rand() * compositions.length)];
  const { first, second } = composition(rand);
  const [inkA, inkB] = faded ? ['#9ca0ab', '#c3c6ce'] : categoryStyles[category].inks;
  const offset = { x: between(rand, -4, 4), y: between(rand, -3, 3) };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      className={className}
      aria-hidden
      focusable="false"
    >
      <filter id={grainId}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
      </filter>
      <rect width={W} height={H} fill="#fbfbf8" />
      <rect width={W} height={H} fill={inkB} opacity={0.14} />
      <g fill={inkA} style={{ mixBlendMode: 'multiply' }} className={animate ? 'ink-down' : undefined}>
        {first}
      </g>
      <g
        fill={inkB}
        opacity={0.92}
        transform={`translate(${offset.x} ${offset.y})`}
        style={{ mixBlendMode: 'multiply' }}
      >
        <g className={animate ? 'ink-down ink-down-late' : undefined}>{second}</g>
      </g>
      <rect width={W} height={H} filter={`url(#${grainId})`} opacity={0.22} />
    </svg>
  );
}
