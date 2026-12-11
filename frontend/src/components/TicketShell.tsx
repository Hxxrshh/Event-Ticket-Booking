import type { ReactNode } from 'react';

interface TicketShellProps {
  /** Colour of the ticket's left edge (the event category's ink). */
  edge: string;
  /** The body of the ticket: what the event is. */
  children: ReactNode;
  /** The tear-off stub: when, how much, and the action. */
  stub: ReactNode;
  /** Greys the ticket out, e.g. for a cancelled booking. */
  muted?: boolean;
  className?: string;
}

/**
 * A printed ticket: a body and a tear-off stub separated by a perforation with
 * punched notches. The stub sits to the right on wider screens and below on phones.
 */
export function TicketShell({ edge, children, stub, muted = false, className = '' }: TicketShellProps) {
  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-lg border border-line bg-card sm:flex-row ${
        muted ? 'opacity-70' : ''
      } ${className}`}
    >
      <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: edge }} aria-hidden />
      <div className="min-w-0 flex-1 py-5 pl-6 pr-5">{children}</div>
      <div className="relative flex flex-col gap-3 border-t-2 border-dashed border-line p-5 sm:w-48 sm:shrink-0 sm:border-l-2 sm:border-t-0">
        {/* Punched notches where the perforation meets the ticket edge */}
        <span className="absolute -left-3 -top-3 size-6 rounded-full border border-line bg-paper" aria-hidden />
        <span
          className="absolute -right-3 -top-3 size-6 rounded-full border border-line bg-paper sm:-bottom-3 sm:-left-3 sm:right-auto sm:top-auto"
          aria-hidden
        />
        {stub}
      </div>
    </article>
  );
}
