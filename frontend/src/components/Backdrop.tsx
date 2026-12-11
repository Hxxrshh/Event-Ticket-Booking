import type { ReactNode } from 'react';

/**
 * The page behind everything: paper grain and a faint halftone grid.
 * Kept low-contrast so the content on top stays easy to read.
 */
export function Backdrop() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <div className="backdrop-halftone absolute inset-0" />
      <div className="backdrop-grain absolute inset-0" />
    </div>
  );
}

/**
 * A page's masthead: a full-width band of riso yellow with a halftone screen and
 * two ink discs overprinted on it, bleeding off the edge like a printed poster.
 * Text on it is always full ink for contrast.
 */
export function Masthead({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <section className="relative isolate overflow-hidden border-b-2 border-ink bg-riso-yellow">
      <div className="masthead-halftone absolute inset-0 -z-10" aria-hidden />
      <div
        className="absolute -right-40 -top-44 -z-10 size-[280px] rounded-full bg-riso-pink mix-blend-multiply lg:-right-64 lg:-top-60 lg:size-[440px]"
        aria-hidden
      />
      <div
        className="absolute -bottom-56 right-24 -z-10 hidden size-[320px] rounded-full bg-accent mix-blend-multiply md:block"
        aria-hidden
      />
      <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>
    </section>
  );
}
