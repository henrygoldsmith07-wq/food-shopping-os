import { headers } from 'next/headers';
import Link from 'next/link';

export const metadata = {
  title: 'Forq demo — a sample week of meals, shopping and pantry',
  description: 'Try Forq without an account: a sample week with seven dinners, a pantry-aware shopping list and receipts, in a sandbox where nothing is saved.',
  alternates: { canonical: '/demo' },
  openGraph: {
    title: 'Forq demo — a sample week of meals, shopping and pantry',
    description: 'Try Forq without an account: seven dinners, a pantry-aware shopping list and receipts, nothing saved.',
    url: '/demo',
  },
};

/**
 * Forq instant demo — the food loop.
 * Seeded week lives in the isolated demo sandbox (`?demo=1`); nothing here
 * touches the real kitchen.
 */
export default async function DemoPage() {
  // The proxy's per-request CSP nonce is injected into Next scripts only for
  // dynamic responses; keeping this route static makes the strict CSP block hydration.
  await headers();
  return (
    <main
      className="screen-paprika mx-auto min-h-screen max-w-3xl px-4 py-10 text-center wrap-anywhere sm:px-5"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <h1 className="text-[clamp(1.5rem,7vw,2.25rem)] font-black tracking-tight">Try a sample week of meals, shopping and pantry</h1>
      <p className="mx-auto mt-4 max-w-2xl text-lg font-extrabold leading-snug">Tell Forq what you are eating; it works out what to buy; it helps you waste less.</p>
      <p className="mx-auto mt-3 max-w-2xl text-base font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
        Seven dinners, a pantry-aware shopping list and receipts. Nothing is saved.
      </p>
      <div className="card card-anchor mx-auto mt-6 flex max-w-md items-center justify-center gap-5 !p-5 text-left">
        <p className="numeral text-[4.5rem]" style={{ color: 'var(--screen-accent)' }}>7</p>
        <div className="min-w-0">
          <p className="text-[0.9375rem] font-extrabold leading-tight">dinners on the calendar</p>
          <p className="mt-0.5 text-[0.75rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>one list, pantry already subtracted, and the receipts behind it</p>
        </div>
      </div>
      <ol className="mx-auto mt-6 max-w-xl space-y-2 text-left text-[0.9375rem] font-semibold" style={{ color: 'var(--muted)' }}>
        <li><strong style={{ color: 'var(--ink)' }}>1. Plan meals</strong> — seven dinners already on the calendar.</li>
        <li><strong style={{ color: 'var(--ink)' }}>2. Buy exactly what you need</strong> — one list, pantry already subtracted.</li>
        <li><strong style={{ color: 'var(--ink)' }}>3. Waste less</strong> — leftovers, waste and next-week lessons.</li>
      </ol>
      <Link
        href="/?demo=1"
        className="press pill-btn mt-7 inline-flex text-[1rem]"
      >
        Explore an example week →
      </Link>
      <div className="card mx-auto mt-8 max-w-xl !p-5 text-left">
        <p className="text-[0.9375rem] font-extrabold">Like this week? Start your kitchen from it.</p>
        <p className="mt-1 text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
          Copies the 7 dinners and pantry staples into your real kitchen for the next seven days.
          Meals you already planned are kept.
        </p>
        <Link
          href="/?demo=1&adopt=1"
          className="press pill-btn pill-btn-soft mt-4 inline-flex !min-h-0 !px-4 !py-2.5 text-[0.8125rem]"
        >
          Start my kitchen from this week →
        </Link>
      </div>
      <p className="mt-6 text-[0.8125rem] font-bold" style={{ color: 'var(--muted)' }}>
        Forq is free, with no account needed. <Link href="/pricing" className="press underline">See plans</Link>
      </p>
    </main>
  );
}
