import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Card, Section } from './ui.jsx';

/**
 * "Plan" — what Forq costs, findable from inside the app. The free plan is
 * everything on this device; the Household plan is planned, not on sale yet,
 * and the pricing page is where the "what would you pay" question lives.
 */
export default function PlanRow() {
  return (
    <Section title="Plan" className="">
      <Card className="space-y-2">
        <p className="font-bold text-[0.9375rem]">Forq is free</p>
        <p className="text-[0.75rem] font-semibold" style={{ color: 'var(--muted)' }}>
          Everything on this device is free, with no account needed. A Household plan for sync and sharing is planned, not on sale yet.
        </p>
        <Link
          href="/pricing"
          className="press flex w-full items-center justify-between rounded-xl border px-4 py-3 text-[0.9375rem] font-extrabold"
          style={{ borderColor: 'var(--line)' }}
        >
          <span>See plans</span>
          <ArrowRight size={15} />
        </Link>
      </Card>
    </Section>
  );
}
