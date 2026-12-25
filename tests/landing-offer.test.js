import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read = (file) => readFileSync(file, 'utf8');

describe('the landing page states the offer', () => {
  it('leads the showcase footer with Free and keeps the promise', () => {
    const showcase = read('src/components/OnboardingShowcase.jsx');
    expect(showcase).toContain('Free.</strong>');
    expect(showcase).toContain('Tell Forq what you are eating; it works out what to buy; it helps you waste less.');
    expect(showcase).not.toMatch(/free trial|money-back|guaranteed/i);
  });

  it('mentions Free in the mobile footer too', () => {
    expect(read('src/components/Onboarding.jsx')).toContain('Free · No account needed · Sync is optional');
  });

  it('states the offer on the server-rendered landing intro', () => {
    const page = read('src/app/page.jsx');
    expect(page).toContain('Free, with no account needed.');
    expect(page).not.toMatch(/free trial|money-back|guaranteed/i);
  });

  it('links the plans page from the landing card', () => {
    const recovery = read('src/components/OnboardingRecovery.jsx');
    expect(recovery).toContain('href="/pricing"');
    expect(recovery).toContain('See plans');
    expect(recovery).toContain("from 'next/link'");
  });
});
