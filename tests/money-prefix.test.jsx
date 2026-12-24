import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { NumberField } from '../src/components/FoodDetail.jsx';

const read = (file) => readFileSync(file, 'utf8');

afterEach(cleanup);

describe('money fields put the pound sign before the amount', () => {
  it('renders a prefix before the input', () => {
    render(<NumberField label="Weekly food budget" value="75" onChange={() => {}} prefix="£" step={5} />);
    const field = screen.getByLabelText(/Weekly food budget/);
    const pound = screen.getByText('£');
    expect(pound.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps non-money suffixes after the input', () => {
    render(<NumberField label="Your age" value="30" onChange={() => {}} suffix="yrs" step={1} />);
    const field = screen.getByLabelText(/Your age/);
    const unit = screen.getByText('yrs');
    expect(field.compareDocumentPosition(unit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('uses prefix="£" for every currency field and never suffix="£"', () => {
    const files = [
      'src/components/OnboardingDetailsStep.jsx',
      'src/components/ProfileTab.jsx',
      'src/components/ShopForms.jsx',
      'src/components/PantryAddForm.jsx',
    ];
    for (const file of files) {
      const source = read(file);
      expect(source, file).not.toContain('suffix="£"');
      expect(source, file).toContain('prefix="£"');
    }
    const offers = read('src/components/OffersPanel.jsx');
    expect(offers).not.toContain('suffix="£"');
    expect(offers).not.toMatch(/suffix=\{[^}]*'£'/);
    expect(offers).toContain("prefix={draftCoupon.kind === 'money' ? '£' : undefined}");
    expect(offers).toContain("prefix={draftOffer.kind === 'money' ? '£' : undefined}");
  });
});
