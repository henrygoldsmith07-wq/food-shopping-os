import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Card } from './ui.jsx';
import StarterAccount from './AccountSignIn.jsx';
import OnboardingOutcome from './OnboardingOutcome.jsx';
import { ENTRY_GOALS, HOLDING_BACK } from './onboarding-config.js';

export default function OnboardingWelcomeStep({ name, setName, entryGoal, setEntryGoal, setStep }) {
  const [blocker, setBlocker] = useState(null);
  const chosen = HOLDING_BACK.find((item) => item.id === blocker);
  return <>
    <fieldset>
      <legend className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>What would you like help with first?</legend>
      <div className="mt-3 grid gap-2.5">{ENTRY_GOALS.map(({ id, title, text, Icon }) => (
        <button key={id} type="button" aria-pressed={entryGoal === id} onClick={() => setEntryGoal(id)} className="press flex min-h-[4.5rem] w-full flex-col items-start gap-2 rounded-xl border p-2.5 text-left transition-colors sm:flex-row sm:items-center sm:gap-3 sm:p-3.5" style={{ background: entryGoal === id ? 'var(--accent-soft)' : 'var(--card)', borderColor: entryGoal === id ? 'var(--accent)' : 'var(--line)', boxShadow: entryGoal === id ? '0 0 0 1px var(--accent), 0 10px 28px color-mix(in srgb, var(--accent) 8%, transparent)' : 'none' }}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10" style={{ background: entryGoal === id ? 'var(--accent)' : 'var(--card-2)', color: entryGoal === id ? 'var(--on-accent)' : 'var(--muted)' }}><Icon size={18} /></span>
          <span className="min-w-0"><span className="block text-[0.9375rem] font-extrabold">{title}</span><span className="block text-[0.8125rem] font-semibold" style={{ color: 'var(--muted)' }}>{text}</span></span>
          <span className="ml-auto hidden shrink-0 sm:block" style={{ color: entryGoal === id ? 'var(--accent)' : 'var(--line)' }}><CheckCircle2 size={19} strokeWidth={entryGoal === id ? 2.5 : 1.7} /></span>
        </button>
      ))}</div>
    </fieldset>
    <fieldset>
      <legend className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>What gets in the way?</legend>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {HOLDING_BACK.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={blocker === id}
            onClick={() => setBlocker(blocker === id ? null : id)}
            className="press rounded-full border px-3 py-1.5 text-[0.75rem] font-extrabold"
            style={{
              borderColor: blocker === id ? 'var(--accent)' : 'var(--line)',
              background: blocker === id ? 'var(--accent-soft)' : 'transparent',
              color: blocker === id ? 'var(--accent)' : 'var(--muted)',
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {chosen && (
        <p className="mt-2 text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>{chosen.payoff}</p>
      )}
    </fieldset>
    <OnboardingOutcome goal={entryGoal} />
    <Card className="space-y-3"><label className="block">
      <span className="text-[0.75rem] font-bold" style={{ color: 'var(--faint)' }}>What should we call you? <span className="normal-case tracking-normal">(optional)</span></span>
      <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && setStep(1)} placeholder="Your name" aria-label="Your name" className="mt-1.5 w-full rounded-xl border px-4 py-3 text-[0.9375rem] font-semibold outline-none" style={{ background: 'var(--card)', borderColor: 'var(--line)', color: 'var(--ink)' }} />
    </label></Card>
    <StarterAccount />
  </>;
}
