import type { ReactNode } from 'react';
import type { EventCategory } from '../api/types';
import { Masthead } from '../components/Backdrop';
import { PosterArt } from '../components/PosterArt';

/** Three posters pinned to the wall, as a taste of what's on. */
const wall: {
  seed: string;
  category: EventCategory;
  name: string;
  date: string;
  className: string;
}[] = [
  {
    seed: 'NEON-NIGHTS',
    category: 'concert',
    name: 'Neon Nights Live',
    date: '17 Dec',
    className: 'left-0 top-8 w-[33%] -rotate-3',
  },
  {
    seed: 'DERBY-FINAL',
    category: 'sports',
    name: 'City Derby Final',
    date: '20 Dec',
    className: 'left-[67%] top-10 w-[33%] rotate-3',
  },
  {
    seed: 'HAMLET-REV',
    category: 'theatre',
    name: 'Hamlet, Reimagined',
    date: '14 Dec',
    className: 'left-[33%] top-0 z-10 w-[34%] -rotate-1',
  },
];

function PosterWall() {
  return (
    <div className="relative mt-10 h-[300px] max-w-xl" aria-hidden>
      {wall.map((poster) => (
        <div
          key={poster.seed}
          className={`absolute overflow-hidden rounded-md bg-card shadow-[4px_4px_0_var(--color-ink)] ring-1 ring-ink ${poster.className}`}
        >
          <PosterArt
            seed={poster.seed}
            category={poster.category}
            className="block aspect-[4/3] w-full"
          />
          <div className="px-3 py-2">
            <div className="font-display text-xl font-extrabold leading-none">{poster.name}</div>
            <div className="mt-0.5 text-sm font-bold text-ink-soft">{poster.date}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Two-column layout shared by the login and register screens. */
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <Masthead className="grid items-center gap-12 py-12 lg:min-h-[calc(100vh-4.5rem)] lg:grid-cols-[1.15fr_1fr]">
      <section className="hidden lg:block">
        <h1 className="max-w-xl text-8xl font-extrabold leading-[0.88] tracking-tight">
          Gigs, talks, matches and plays.
        </h1>
        <p className="mt-5 max-w-md text-lg font-semibold">
          See what's on, book the seats you want in a minute, and keep every ticket in one place.
        </p>
        <PosterWall />
      </section>

      <section className="mx-auto w-full max-w-md rounded-xl bg-card p-8 ring-2 ring-ink shadow-[6px_6px_0_var(--color-ink)]">
        <h2 className="text-5xl font-extrabold leading-none tracking-tight">{title}</h2>
        <p className="mt-2 text-ink-soft">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </section>
    </Masthead>
  );
}
