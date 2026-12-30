import { CheckCircle2 } from 'lucide-react';
import { Card } from './ui.jsx';
import StarterAccount from './AccountSignIn.jsx';
import OnboardingOutcome from './OnboardingOutcome.jsx';
import { BLOCKERS, ENTRY_GOALS } from './onboarding-config.js';

export default function OnboardingWelcomeStep({ name, setName, entryGoal, setEntryGoal, setStep, blocker = null, setBlocker = () => {} }) {
  return <>
    <fieldset>
      <legend className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>What would you like help with first?</legend>
      <div className="mt-2.5 grid gap-2">
        {ENTRY_GOALS.map(({ id, title, text, Icon }) => {
          const active = entryGoal === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setEntryGoal(id)}
              className="press flex min-h-[4rem] w-full items-center gap-3 rounded-xl border p-3 text-left transition-colors"
              style={{
                background: active ? 'var(--accent-soft)' : 'var(--card)',
                borderColor: active ? 'var(--screen-accent)' : 'var(--line)',
                boxShadow: active ? '0 0 0 1px var(--screen-accent), 0 10px 24px -12px color-mix(in srgb, var(--screen-accent) 55%, transparent)' : 'none',
              }}
            >
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                style={{ background: active ? 'var(--screen-accent)' : 'var(--card-2)', color: active ? 'var(--on-accent)' : 'var(--muted)' }}
              >
                <Icon size={18} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.9375rem] font-extrabold leading-snug">{title}</span>
                <span className="block text-[0.75rem] font-semibold leading-snug" style={{ color: 'var(--muted)' }}>{text}</span>
              </span>
              <CheckCircle2 size={19} strokeWidth={active ? 2.6 : 1.7} className="shrink-0" style={{ color: active ? 'var(--screen-accent)' : 'var(--line)' }} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </fieldset>

    <fieldset>
      <legend className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>What’s holding you back?</legend>
      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
        {BLOCKERS.map(({ id, title, Icon }) => {
          const active = blocker === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setBlocker(active ? null : id)}
              className="press flex min-h-[3rem] items-center gap-2.5 rounded-full border px-3.5 py-2.5 text-left text-[0.8125rem] font-bold leading-snug transition-colors"
              style={active
                ? { background: 'var(--screen-accent)', borderColor: 'var(--screen-accent)', color: 'var(--on-accent)' }
                : { background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }}
            >
              <Icon size={15} className="shrink-0" aria-hidden="true" />
              <span className="min-w-0">{title}</span>
            </button>
          );
        })}
      </div>
    </fieldset>

    <OnboardingOutcome goal={entryGoal} blocker={blocker} />

    <Card className="space-y-3"><label className="block">
      <span className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>What should we call you? <span className="normal-case tracking-normal">(optional)</span></span>
      <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setStep(1)} placeholder="Your name" aria-label="Your name" className="mt-1.5 w-full rounded-full border px-4 py-3 text-[0.9375rem] font-semibold outline-none" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }} />
    </label></Card>
    <StarterAccount />
  </>;
}
