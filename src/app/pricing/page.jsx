import { headers } from 'next/headers';
import Link from 'next/link';
import { Check } from 'lucide-react';

const ISSUE_URL = 'https://github.com/henrygoldsmith07-wq/food-shopping-os/issues/new?title=Forq%20Household%20%E2%80%94%20what%20I%27d%20pay&body=What%20I%20would%20use%20it%20for%3A%0AWhat%20I%20would%20pay%3A%20%C2%A3';

export const metadata = {
  title: 'Forq pricing — free, no account needed',
  description: 'Forq is free: plan meals, build a pantry-aware shopping list and waste less on this device, with no account. A paid Household plan for sync and sharing is planned, not on sale yet.',
  alternates: { canonical: '/pricing' },
  openGraph: {
    title: 'Forq pricing — free, no account needed',
    description: 'Forq is free on this device, with no account. A paid Household plan for sync and sharing is planned, not on sale yet.',
    url: '/pricing',
  },
};

const FREE = [
  'Plan meals for the week',
  'Pantry-aware shopping list',
  'Cook mode, leftovers and waste',
  'Receipts, budget and price memory',
  'Reminders and calendar export',
];

const HOUSEHOLD = [
  'Sync across devices',
  'A shared kitchen for your household',
  'Receipt photo scanning',
  'AI coach relay',
];

const FAQ = [
  {
    q: 'Is there a paid plan today?',
    a: 'No. Forq is free while in beta. A Household plan for sync and sharing is planned; nothing is on sale yet.',
  },
  {
    q: 'What will the Household plan cost?',
    a: 'Not set yet. If it would be worth paying for, open the issue above and say what you would pay — that is the signal used to set it.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. Forq saves your kitchen in this browser on this device. Signing in to sync is optional and only exists when a server is configured.',
  },
  {
    q: 'Where does my data live?',
    a: 'On this device, in this browser. Nothing is uploaded unless you choose a server-backed action.',
  },
];

/**
 * Forq plans — the honest pricing surface: the free plan is everything that
 * works on this device today; the Household plan is planned, not on sale, and
 * the only ask is what it would be worth to you.
 */
export default async function PricingPage() {
  // Same reason as /demo: the proxy's per-request CSP nonce is injected into
  // Next scripts only for dynamic responses.
  await headers();
  return (
    <main
      className="mx-auto min-h-screen max-w-3xl px-5 py-10"
      style={{ background: 'var(--bg)', color: 'var(--ink)' }}
    >
      <p className="text-[0.75rem] font-black" style={{ color: 'var(--accent)' }}>
        Forq · plans
      </p>
      <h1 className="mt-3 text-4xl font-black tracking-tight">Free to plan your week.</h1>
      <p className="mt-4 max-w-2xl text-lg font-extrabold leading-snug">
        No account, no card, no trial. Every part of the loop works on this device for nothing.
      </p>
      <p className="mt-3 max-w-2xl text-base font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
        Tell Forq what you are eating; it works out what to buy; it helps you waste less.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <section
          className="rounded-xl border p-5 text-left"
          style={{ borderColor: 'var(--accent)', background: 'var(--card)' }}
          aria-labelledby="plan-free"
        >
          <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--accent)' }}>Free</p>
          <h2 id="plan-free" className="mt-1 text-2xl font-black tracking-tight">£0</h2>
          <p className="mt-1 text-[0.9375rem] font-extrabold">Everything on this device</p>
          <ul className="mt-4 space-y-2 text-[0.9375rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {FREE.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check size={15} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: 'var(--accent)' }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link
            href="/"
            className="press mt-5 inline-flex rounded-xl px-5 py-3 text-sm font-black"
            style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            Start free →
          </Link>
          <p className="mt-3 text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
            No account · works offline · your kitchen stays in this browser
          </p>
        </section>

        <section
          className="rounded-xl border p-5 text-left"
          style={{ borderColor: 'var(--line)', background: 'var(--card)' }}
          aria-labelledby="plan-household"
        >
          <p className="text-[0.75rem] font-extrabold" style={{ color: 'var(--muted)' }}>Forq Household</p>
          <h2 id="plan-household" className="mt-1 text-2xl font-black tracking-tight">Planned</h2>
          <p className="mt-1 text-[0.9375rem] font-extrabold">For the same kitchen on more than one device</p>
          <ul className="mt-4 space-y-2 text-[0.9375rem] font-semibold" style={{ color: 'var(--muted)' }}>
            {HOUSEHOLD.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: 'var(--faint)' }} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <a
            href={ISSUE_URL}
            target="_blank"
            rel="noreferrer"
            className="press mt-5 inline-flex rounded-xl border px-5 py-3 text-sm font-extrabold"
            style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
          >
            Tell us what you would pay →
          </a>
          <p className="mt-3 text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>
            Not on sale yet · these need a server · the live app runs local-first only today
          </p>
        </section>
      </div>

      <section className="mt-10" aria-labelledby="plans-faq">
        <h2 id="plans-faq" className="text-xl font-black tracking-tight">Questions</h2>
        <div className="mt-3 divide-y rounded-xl border" style={{ borderColor: 'var(--line)' }}>
          {FAQ.map(({ q, a }) => (
            <details key={q} className="group px-4 py-3">
              <summary className="cursor-pointer list-none text-[0.9375rem] font-extrabold">
                {q}
              </summary>
              <p className="mt-2 text-[0.9375rem] font-semibold leading-relaxed" style={{ color: 'var(--muted)' }}>
                {a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <footer className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-2 border-t pt-5 text-[0.8125rem] font-bold" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}>
        <Link href="/" className="press underline">Open Forq</Link>
        <Link href="/demo" className="press underline">Try the demo</Link>
        <a href="https://github.com/henrygoldsmith07-wq/food-shopping-os/blob/main/docs/PRIVACY.md" target="_blank" rel="noreferrer" className="press underline">Privacy</a>
        <a href="https://github.com/henrygoldsmith07-wq/food-shopping-os" target="_blank" rel="noreferrer" className="press underline">Source</a>
      </footer>
    </main>
  );
}
