import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * Taste rule 3 on the onboarding card: the card is rounded-3xl (24px) with
 * 10px padding on a phone and 28–32px from sm up, so the boxes inside it
 * take the standard 12px card radius (rounded-xl) — 24 − 10 = 14 at phone
 * width — and the box nested inside the pantry card (12 − 20 < 0) is square.
 */
const read = (rel) => readFileSync(rel, 'utf8');

describe('onboarding card nested boxes (taste rule 3)', () => {
  it('keeps the outer card at rounded-3xl and its inner boxes at rounded-xl', () => {
    const onboarding = read('src/components/Onboarding.jsx');
    expect(onboarding).toContain('w-full rounded-3xl border p-2.5 sm:p-7 lg:p-8');
    expect(onboarding).toContain('rounded-xl border p-5 sm:p-6');
    expect(onboarding).toContain('rounded-xl border p-2.5 sm:p-5');
    expect(onboarding).not.toMatch(/rounded-3xl border p-5 sm:p-6/);
    expect(onboarding).not.toMatch(/rounded-3xl border p-2\.5 sm:p-5/);
    expect(read('src/components/OnboardingWelcomeStep.jsx')).not.toContain('rounded-3xl');
    expect(read('src/components/StarterPicker.jsx')).not.toContain('rounded-3xl');
    expect(read('src/components/AccountSignIn.jsx')).not.toContain('rounded-3xl');
  });

  it('squares the box nested inside the pantry card (12 − 20 < 0)', () => {
    const onboarding = read('src/components/Onboarding.jsx');
    expect(onboarding).toContain('<div className="mt-4 border p-4"');
    expect(onboarding).not.toContain('mt-4 rounded-xl border p-4');
  });
});
