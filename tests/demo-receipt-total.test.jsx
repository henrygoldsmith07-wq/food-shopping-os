import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({ app: null }));

vi.mock('../src/lib/store.jsx', () => ({ useApp: () => mocks.app }));
vi.mock('../src/data/exampleWeek.js', () => ({
  DEMO_BANNER: 'Demo only',
  DEMO_LABEL: 'Demo',
  DEMO_WALKTHROUGH: [
    { title: 'Record the shop', blurb: 'Enter the total', action: 'recordShop' },
    { title: 'Done', blurb: 'Finished' },
  ],
}));

const { default: DemoWalkthrough } = await import('../src/components/DemoWalkthrough.jsx');

describe('demo receipt recording', () => {
  beforeEach(() => {
    const list = [{ id: 'item-1', name: 'Milk', checked: false }];
    mocks.app = {
      isDemoMode: true,
      shoppingList: list,
      toggleChecked: vi.fn((id) => {
        const item = list.find((entry) => entry.id === id);
        if (item) item.checked = true;
      }),
      recordShop: vi.fn(),
      exitDemoMode: vi.fn(),
      adoptDemoWeek: vi.fn(() => false),
    };
  });

  afterEach(cleanup);

  it('records an explicit total in one click when every row started unticked', () => {
    render(<DemoWalkthrough onNavigate={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('Demo receipt total'), { target: { value: '12.34' } });
    fireEvent.click(screen.getByRole('button', { name: 'Next demo step' }));

    expect(mocks.app.toggleChecked).toHaveBeenCalledWith('item-1');
    expect(mocks.app.recordShop).toHaveBeenCalledTimes(1);
    expect(mocks.app.recordShop).toHaveBeenCalledWith({
      store: 'Demo Market',
      total: 12.34,
      toPantry: true,
      location: 'Cupboard',
    });
    expect(screen.getByText(/1 item recorded with your £12.34 demo total/)).toBeTruthy();
    expect(screen.getByText('Done')).toBeTruthy();
  });
});
