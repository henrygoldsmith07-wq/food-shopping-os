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
      className="mx-auto min-h-screen max-w-3xl px-5 py-10 text-center"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <p className="text-[0.75rem] font-black" style={{ color: 'var(--accent)' }}>
        Forq · instant demo
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">Try a sample week of meals, shopping and pantry</h1>
      <p className="mx-auto mt-4 max-w-2xl text-lg font-extrabold leading-snug">Tell Forq what you are eating; it works out what to buy; it helps you waste less.</p>
      <p className="mx-auto mt-3 max-w-2xl text-base font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
        A seeded week with a plan, a pantry-aware shopping list and receipts.
        Explore it in an isolated sandbox — nothing is saved or counted.
      </p>
      <ol className="mx-auto mt-6 max-w-xl space-y-2 text-left text-[0.9375rem] font-semibold" style={{ color: 'var(--muted)' }}>
        <li><strong style={{ color: 'var(--ink)' }}>1. Plan meals</strong> — seven dinners already on the calendar.</li>
        <li><strong style={{ color: 'var(--ink)' }}>2. Buy exactly what you need</strong> — one aisle-ready list, pantry already subtracted.</li>
        <li><strong style={{ color: 'var(--ink)' }}>3. Waste less</strong> — leftovers, waste and next-week lessons.</li>
      </ol>
      <Link
        href="/?demo=1"
        className="press mt-8 inline-flex rounded-xl px-5 py-3.5 text-sm font-black"
        style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
      >
        Explore an example week →
      </Link>
      <p className="mt-3 text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
        No account · nothing saved · exit anytime
      </p>
      <div className="mx-auto mt-8 max-w-xl rounded-xl border px-5 py-4 text-left" style={{ borderColor: 'var(--line)' }}>
        <p className="text-[0.9375rem] font-extrabold">Like this week? Start your kitchen from it.</p>
        <p className="mt-1 text-[0.8125rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
          Copies the 7 dinners and pantry staples into your real kitchen, rebased onto the seven days starting today —
          meals you already planned are kept. Demo receipts stay behind — your spending history starts empty and honest.
        </p>
        <Link
          href="/?demo=1&adopt=1"
          className="press mt-3 inline-flex rounded-xl border px-4 py-2.5 text-sm font-extrabold"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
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
