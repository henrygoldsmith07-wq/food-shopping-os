import { describe, expect, it, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import NextActionCard from '../src/components/NextActionCard.jsx';
import RecommendationExplanation from '../src/components/RecommendationExplanation.jsx';

afterEach(() => cleanup());

const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

describe('Home north-star pieces (docs/DESIGN.md)', () => {
  it('renders the lead card with a stroke icon, not an emoji glyph', () => {
    const { container } = render(
      <NextActionCard
        action={{ id: 'plan-week', title: 'Plan this week', detail: 'Seven dinners, one list.', cta: 'Start planning' }}
        onRun={() => {}}
      />,
    );
    expect(container.textContent).not.toMatch(EMOJI);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(container.textContent).toContain('Start planning');
  });

  it('renders the explanation working-out as receipt-ticket rows', () => {
    const explanation = {
      coverage: { pct: 43, have: 3, total: 7 },
      expiring: [],
      timeMins: 25,
      schedule: { fits: true, reason: "today's schedule" },
      cost: 2.17,
      leftover: { note: '' },
      seasonal: null,
      taste: 0,
    };
    const { container } = render(<RecommendationExplanation explanation={explanation} />);
    expect(container.querySelectorAll('.ticket-leader')).toHaveLength(2);
    expect(container.textContent).toContain('Already in your kitchen');
    expect(container.textContent).toContain('3/7 ingredients');
    expect(container.textContent).toContain('43%');
    expect(container.textContent).toContain('Cost per person');
    expect(container.textContent).toContain('£2.17/person');
  });
});
