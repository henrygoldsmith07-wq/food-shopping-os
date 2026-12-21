import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import ListTotalBar from '../src/components/ListTotalBar.jsx';

const unknown = { id: 'unknown', name: 'Zzyzx root', price: 0, checked: false };
const priced = { id: 'priced', name: 'Milk', price: 1.5, checked: false };

describe('ListTotalBar price-state wording', () => {
  afterEach(() => cleanup());

  it('does not present an entirely unpriced list as a zero-cost shop', () => {
    render(<ListTotalBar items={[unknown, { ...unknown, id: 'unknown-2', name: 'Qwx unknown', checked: true }]} evidence={{}} />);

    expect(screen.getByText('No prices yet')).toBeDefined();
    expect(screen.getByText(/Add a price to any row/)).toBeDefined();
    expect(screen.queryByText('£0.00')).toBeNull();
  });

  it('says that partial totals include only rows with a price or estimate', () => {
    render(<ListTotalBar items={[priced, unknown]} evidence={{}} />);

    expect(screen.getByText('£1.50')).toBeDefined();
    expect(screen.getByText(/1 not priced yet/)).toBeDefined();
    expect(screen.getByText('All amounts include rows with a price or estimate only.')).toBeDefined();
  });

  it('keeps the existing wording when every row has a price', () => {
    render(<ListTotalBar items={[{ ...priced, checked: true }, { ...priced, id: 'bread', name: 'Bread', price: 1.2 }]} evidence={{}} />);

    expect(screen.getByText('£2.70')).toBeDefined();
    expect(screen.getByText('£1.50')).toBeDefined();
    expect(screen.getByText(/£1\.20 to go/)).toBeDefined();
    expect(screen.queryByText(/All amounts include/)).toBeNull();
    expect(screen.queryByText('No prices yet')).toBeNull();
  });
});
