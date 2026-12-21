import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import StaplesSection from '../src/components/StaplesSection.jsx';

afterEach(cleanup);

describe('due-soon staples', () => {
  it('uses a decorative stroke icon and preserves the cadence and add action', () => {
    const onAdd = vi.fn();
    const staple = { name: 'Milk', emoji: '🥛', since: 12, cadence: 7, dueNow: true };
    render(
      <StaplesSection
        staples={[staple]}
        staplesDue={[staple]}
        store="Tesco"
        onAdd={onAdd}
      />,
    );

    const button = screen.getByRole('button', { name: /Milk/ });
    expect(button.textContent).toContain('Milk');
    expect(button.textContent).toContain('12 days · every ~7');
    expect(button.textContent).not.toContain('🥛');
    const icon = button.querySelector('svg');
    expect(icon).not.toBeNull();
    expect(icon.getAttribute('aria-hidden')).toBe('true');

    fireEvent.click(button);
    expect(onAdd).toHaveBeenCalledWith({
      name: 'Milk', emoji: '🥛', qty: '', store: 'Tesco',
    });
  });

  it('stays absent when no staple is due', () => {
    const staple = { name: 'Milk', emoji: '🥛', since: 2, cadence: 7, dueNow: false };
    const { container } = render(
      <StaplesSection staples={[staple]} staplesDue={[]} store="Tesco" onAdd={() => {}} />,
    );
    expect(container.firstChild).toBeNull();
  });
});
