import { useState } from 'react';
import { LockKeyhole, ReceiptText, UtensilsCrossed } from 'lucide-react';
import { gbp } from '../lib/utils.js';
import WeekJar from './WeekJar.jsx';

/**
 * The onboarding's value pages: one page per core value of the loop
 * (plan meals → buy exactly what you need → waste less food), each with its
 * own visual anchor — the Week Jar, the list total, the use-first count.
 * Dots underneath work like a page counter and let you step through them;
 * the form beside it never hides behind a timer.
 */
const PAGES = [
  {
    id: 'plan',
    kicker: 'Plan meals',
    line: 'One page for the week’s dinners. The jar fills as you pick.',
  },
  {
    id: 'shop',
    kicker: 'Buy exactly what you need',
    line: 'One list, pantry already subtracted, priced before you go.',
  },
  {
    id: 'waste',
    kicker: 'Waste less food',
    line: 'Anything near its date is flagged and planned before it turns.',
  },
];

function ValueVisual({ id }) {
  if (id === 'plan') {
    return (
      <div className="flex items-center gap-3">
        <WeekJar filled={5} total={7} size={78} label="Five of seven dinners planned" />
        <p className="numeral text-[3.5rem]" style={{ color: 'var(--screen-accent)' }}>
          5<span className="text-[1.375rem] font-extrabold" style={{ color: 'var(--ink-3)' }}>/7</span>
        </p>
      </div>
    );
  }
  if (id === 'shop') {
    return (
      <div className="min-w-0">
        <p className="numeral text-[3.5rem]">{gbp(24.07, { always: true })}</p>
        <p className="mt-1 inline-flex items-center gap-1.5 text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>
          <ReceiptText size={13} /> 23 items · pantry subtracted
        </p>
      </div>
    );
  }
  return (
    <div className="min-w-0">
      <p className="numeral text-[3.5rem]" style={{ color: 'var(--screen-accent)' }}>3</p>
      <p className="mt-1 text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>use-first flags this week</p>
    </div>
  );
}

export default function OnboardingShowcase({ compact = false }) {
  const [page, setPage] = useState(0);
  const current = PAGES[page];
  return (
    <section className={`${compact ? 'hidden lg:flex' : 'flex'} flex-col justify-between gap-5 py-1 lg:sticky lg:top-0 lg:min-h-[calc(100vh-3.5rem)] lg:py-8`}>
      <div className="flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-full" style={{ background: 'var(--screen-accent)', color: 'var(--on-accent)' }}><UtensilsCrossed size={19} strokeWidth={1.9} /></span>
        <span className="text-[0.9375rem] font-black">Forq</span>
        <span className="ml-auto hidden items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.75rem] font-bold sm:inline-flex lg:hidden" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}><LockKeyhole size={12} /> Local first</span>
      </div>

      <div className="max-w-xl">
        <h1 className="max-w-lg text-[clamp(1.75rem,11vw,2.25rem)] font-black leading-[1.02] tracking-tight lg:text-[3rem]">Good food.<br className="hidden sm:block" /> Less guesswork.</h1>
        <p className="mt-3 max-w-md text-[0.9375rem] font-medium leading-relaxed" style={{ color: 'var(--muted)' }}>Tell Forq what you are eating; it works out what to buy; it helps you waste less.</p>
      </div>

      <div className="hidden lg:block">
        <div className="card card-anchor !p-4 lg:!p-5">
          <ValueVisual id={current.id} />
          <p className="mt-3 text-[0.9375rem] font-extrabold leading-snug">{current.kicker}</p>
          <p className="mt-0.5 text-[0.8125rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>{current.line}</p>
        </div>
        <div className="mt-3 flex items-center justify-center gap-2" role="tablist" aria-label="What Forq does">
          {PAGES.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === page}
              aria-label={`Show: ${item.kicker}`}
              onClick={() => setPage(index)}
              className="press grid h-8 w-8 place-items-center"
            >
              <span
                className="block rounded-full transition-colors"
                style={{
                  width: index === page ? 22 : 8,
                  height: 8,
                  background: index === page ? 'var(--screen-accent)' : 'var(--line)',
                }}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="hidden items-center gap-3 border-t pt-4 text-[0.75rem] font-semibold lg:flex" style={{ borderColor: 'var(--line)', color: 'var(--muted)' }}><span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: 'var(--accent-soft)', color: 'var(--screen-accent)' }}><LockKeyhole size={14} /></span><span><strong style={{ color: 'var(--ink)' }}>Free.</strong> Private by default. No account needed. Sync is optional.</span></div>
    </section>
  );
}
