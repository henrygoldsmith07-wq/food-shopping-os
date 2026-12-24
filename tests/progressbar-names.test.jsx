import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import App from '../src/App.jsx';
import { Meter, Ring } from '../src/components/ui.jsx';

const onboard = () => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Sam' } });
  fireEvent.click(screen.getByText('Continue'));
  fireEvent.click(screen.getByText('Continue'));
  fireEvent.click(screen.getByText('Start using Forq'));
};

const openProfile = () => fireEvent.click(screen.getByRole('button', { name: /^You — profile/ }));

describe('progress bars carry a name or stay out of the accessibility tree', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('forq-state-v2', JSON.stringify({ schemaVersion: 4, onboarded: false, productMode: 'everything' }));
  });
  afterEach(cleanup);

  it('names every progress bar on the profile sheet', () => {
    onboard();
    openProfile();
    const sheet = document.querySelector('[role="dialog"]');
    expect(sheet).toBeTruthy();
    const bars = within(sheet).getAllByRole('progressbar');
    expect(bars.length).toBeGreaterThanOrEqual(5);
    for (const bar of bars) expect(bar.getAttribute('aria-label'), bar.outerHTML.slice(0, 120)).toBeTruthy();
    expect(within(sheet).getByRole('progressbar', { name: 'Calories this week against weekly target' })).toBeTruthy();
    expect(within(sheet).getByRole('progressbar', { name: 'Calories today against goal' })).toBeTruthy();
    for (const macro of ['Protein', 'Carbs', 'Fat']) {
      expect(within(sheet).getByRole('progressbar', { name: `${macro} today against goal` })).toBeTruthy();
    }
  });

  it('hides an unlabelled Meter as decoration and names a labelled one', () => {
    const { container } = render(<Meter value={3} max={10} />);
    expect(container.querySelector('[role="progressbar"]').getAttribute('aria-hidden')).toBe('true');
    cleanup();
    render(<Meter value={3} max={10} label="Water today" />);
    expect(screen.getByRole('progressbar', { name: 'Water today' }).getAttribute('aria-valuenow')).toBe('3');
  });

  it('gives a Ring its name and falls back rather than shipping a nameless bar', () => {
    render(<Ring value={500} max={2000} label="500" sub="of 2,000 kcal" name="Calories today against goal" />);
    expect(screen.getByRole('progressbar', { name: 'Calories today against goal' }).getAttribute('aria-valuetext')).toBe('500 of 2,000 kcal');
    cleanup();
    render(<Ring value={1} max={2} label="1" />);
    expect(screen.getByRole('progressbar', { name: 'Progress' })).toBeTruthy();
  });
});
