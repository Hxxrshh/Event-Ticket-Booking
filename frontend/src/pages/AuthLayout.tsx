import type { ReactNode } from 'react';
import { categoryStyles } from '../components/CategoryBadge';
import { TicketShell } from '../components/TicketShell';

/** A sample of what you get: one ticket, printed the way bookings appear in the app. */
function SampleTicket() {
  return (
    <TicketShell
      edge={categoryStyles.concert.bar}
      className="max-w-lg shadow-[0_18px_40px_-20px_rgba(28,37,65,0.35)]"
      stub={
        <>
          <div className="text-sm text-ink-soft">Admit</div>
          <div className="font-display text-5xl font-bold leading-none">2</div>
          <div className="mt-auto font-display text-lg font-semibold">Row F, 11–12</div>
        </>
      }
    >
      <p className="text-sm font-semibold" style={{ color: categoryStyles.concert.text }}>
        Concert
      </p>
      <p className="mt-1.5 font-display text-2xl font-bold leading-tight">Neon Nights Live</p>
      <p className="mt-2 text-ink-soft">Skyline Arena, Mumbai</p>
      <p className="text-ink-soft">Thu 17 Dec, doors 7:30 pm</p>
    </TicketShell>
  );
}

/** Two-column layout shared by the login and register screens. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:min-h-[calc(100vh-4rem)] lg:grid-cols-[1.1fr_1fr]">
      <section className="hidden lg:block">
        <h1 className="max-w-xl text-6xl font-extrabold leading-[1.02] tracking-tight">
          Concerts, talks, matches and plays. Your seats in a minute.
        </h1>
        <p className="mt-5 max-w-md text-lg text-ink-soft">
          See what's on near you, book the seats you want and keep every ticket in one place.
        </p>
        <div className="mt-10">
          <SampleTicket />
        </div>
      </section>

      <section className="mx-auto w-full max-w-md rounded-xl border border-line bg-card p-8">
        <h2 className="text-3xl font-bold tracking-tight">{title}</h2>
        <p className="mt-1 text-ink-soft">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  );
}
