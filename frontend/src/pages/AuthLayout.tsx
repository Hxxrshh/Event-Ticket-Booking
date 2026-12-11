import { Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

/** Two-column layout shared by the login and register screens. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <section className="hidden lg:block">
        <p className="inline-flex items-center gap-2 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/10 px-3 py-1 text-xs font-medium text-fuchsia-200">
          <Sparkles className="size-3.5" aria-hidden /> Live events, one tap away
        </p>
        <h1 className="mt-6 text-5xl font-bold leading-tight tracking-tight text-white">
          Your next{' '}
          <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-rose-400 bg-clip-text text-transparent">
            unforgettable night
          </span>{' '}
          starts here.
        </h1>
        <p className="mt-5 max-w-md text-lg text-slate-400">
          Concerts, conferences, sports and theatre. Find what's on, grab your seats and manage every booking in one place.
        </p>
      </section>

      <section className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 shadow-2xl shadow-black/30">
        <h2 className="text-2xl font-semibold text-white">{title}</h2>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </section>
    </div>
  );
}
