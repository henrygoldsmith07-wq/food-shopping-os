import { ArrowRight, CalendarDays, Package, ShoppingCart, Wallet } from 'lucide-react';
import { BLOCKERS } from './onboarding-config.js';
import LifeDots from './LifeDots.jsx';

const outcomes = {
  plan: { Icon: CalendarDays, title: 'A week built around your dinners', steps: ['Pick dinners', 'See your plan', 'Review ingredients'] },
  shop: { Icon: ShoppingCart, title: 'One list from the meals you choose', steps: ['Choose meals', 'Combine ingredients', 'Review your list'] },
  pantry: { Icon: Package, title: 'Start with one thing in your kitchen', steps: ['Add an item', 'Confirm quantity', 'Plan around it'] },
  budget: { Icon: Wallet, title: 'A week that fits your budget', steps: ['Pick dinners', 'See the cost', 'Keep inside budget'] },
};

/** The small visual that makes a blocker's payoff concrete — real features, no invented numbers. */
function BlockerPreview({ preview }) {
  if (preview === 'pantry') {
    return (
      <div className="mt-2.5 space-y-1">
        {['Already in your kitchen', 'On the list to buy'].map((label, index) => (
          <p key={label} className="ticket-row text-[0.75rem] font-bold">
            <span>{label}</span><span className="ticket-leader" aria-hidden="true" />
            <span className="ticket-value" style={{ color: index === 0 ? 'var(--screen-accent)' : 'var(--ink)' }}>{index === 0 ? 'subtracted' : 'only what is missing'}</span>
          </p>
        ))}
      </div>
    );
  }
  if (preview === 'budget') {
    return (
      <p className="mt-2.5 ticket-row text-[0.75rem] font-bold">
        <span>Weekly budget</span><span className="ticket-leader" aria-hidden="true" />
        <span className="ticket-value" style={{ color: 'var(--screen-accent)' }}>list priced against it</span>
      </p>
    );
  }
  if (preview === 'waste') {
    return (
      <div className="mt-2.5">
        <LifeDots
          size="sm"
          label="Three items flagged to use first"
          dots={[
            { key: 'a', state: 'planned' }, { key: 'b', state: 'planned' }, { key: 'c', state: 'planned' },
            { key: 'd', state: 'open' }, { key: 'e', state: 'open' }, { key: 'f', state: 'open' }, { key: 'g', state: 'open' },
          ]}
        />
        <p className="mt-1.5 text-[0.75rem] font-bold" style={{ color: 'var(--muted)' }}>3 flagged to use first</p>
      </div>
    );
  }
  return (
    <div className="mt-2.5">
      <p className="ticket-row text-[0.75rem] font-bold">
        <span>Tonight</span><span className="ticket-leader" aria-hidden="true" />
        <span className="ticket-value" style={{ color: 'var(--screen-accent)' }}>one pick, with reasons</span>
      </p>
    </div>
  );
}

/** Explains the selected route — and the blocker's payoff — without inventing stock, meals or savings. */
export default function OnboardingOutcome({ goal, blocker = null }) {
  const { Icon, title, steps } = outcomes[goal] || outcomes.plan;
  const picked = BLOCKERS.find((item) => item.id === blocker) || null;
  return (
    <aside className="rounded-xl p-3 sm:p-4" style={{ background: 'var(--accent-soft)', color: 'var(--ink)' }} aria-label="Your selected starting route">
      {picked ? (
        <div>
          <p className="flex items-center gap-2 text-[0.8125rem] font-extrabold">
            <picked.Icon size={16} aria-hidden="true" />{picked.feature}
          </p>
          <p className="mt-1 text-[0.8125rem] font-semibold leading-snug">{picked.payoff}</p>
          <BlockerPreview preview={picked.preview} />
        </div>
      ) : (
        <>
          <p className="flex items-center gap-2 text-[0.8125rem] font-extrabold"><Icon size={16} aria-hidden="true" />{title}</p>
          <ol className="mt-3 flex flex-wrap items-center gap-x-1 gap-y-2 text-[0.75rem] font-semibold sm:gap-x-2" style={{ color: 'var(--muted)' }}>
            {steps.map((text, index) => <li key={text} className="inline-flex items-center gap-1 sm:gap-2">
              {index > 0 && <ArrowRight size={12} aria-hidden="true" />}
              <span>{index + 1}. {text}</span>
            </li>)}
          </ol>
        </>
      )}
      <p className="mt-3 text-[0.75rem] leading-relaxed" style={{ color: 'var(--muted)' }}>No account needed. Nothing is added until you choose it.</p>
    </aside>
  );
}
