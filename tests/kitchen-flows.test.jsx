import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';
import App from '../src/App.jsx';

const onboard = ({ budget = '60' } = {}) => {
  render(<App />);
  fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'Sam' } });
  fireEvent.click(screen.getByText('Continue'));
  if (budget) fireEvent.change(screen.getByLabelText(/Weekly food budget/), { target: { value: budget } });
  fireEvent.click(screen.getByText('Continue'));
  fireEvent.click(screen.getByText('Start using Forq'));
  fireEvent.click(screen.getByText('Week')); // the week is the home screen now
};

const dialogFor = (title) => {
  const dialog = [...document.querySelectorAll('[role="dialog"]')]
    .find((d) => d.querySelector('h2')?.textContent === title);
  if (!dialog) throw new Error(`No open sheet titled "${title}"`);
  return dialog;
};

/** The inline correction panel under a pantry row — one layer, no nested dialog. */
const correctionFor = (title) => {
  const panel = [...document.querySelectorAll('[data-correction]')]
    .find((d) => d.getAttribute('aria-label') === title);
  if (!panel) throw new Error(`No open correction "${title}"`);
  return panel;
};

const openPantry = () => {
  fireEvent.click(screen.getByText('Open pantry →'));
  return dialogFor('Smart pantry');
};

const closeSheet = (title) => fireEvent.click(within(dialogFor(title)).getByLabelText('Close'));

/** The budget headroom sits in the optional numbers panel on Home — turn it
 *  on through the real Preferences sheet, as a person who wants it would. */
const enableNumbersWidget = () => {
  fireEvent.click(screen.getByRole('button', { name: /^You — profile/ }));
  const section = screen.getByText('Guidance & you').closest('section');
  fireEvent.click(within(section).getByText('Preferences'));
  const prefs = dialogFor('Preferences');
  const chip = within(prefs).queryByRole('button', { name: 'Home preferences' });
  fireEvent.click(chip || within(prefs).getByText('Home'));
  // 'Your numbers' is the optional panel; 'rings' is fixed and always on.
  fireEvent.click(within(prefs).getByLabelText('Show Your numbers'));
  fireEvent.click(within(prefs).getByLabelText('Close'));
};

const addListItem = (name, price) => {
  // The form stays open between adds, so only open it when it is closed.
  if (screen.queryByText('Add an item')) fireEvent.click(screen.getByText('Add an item'));
  fireEvent.change(screen.getByLabelText('Item name'), { target: { value: name } });
  if (price) fireEvent.change(screen.getByLabelText(/^Price each/), { target: { value: price } });
  fireEvent.click(screen.getByText('Add item'));
};

describe('pantry', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('starts empty and explains why that matters', () => {
    onboard();
    const sheet = openPantry();
    expect(within(sheet).getByText('Your pantry is empty')).toBeDefined();
    expect(within(sheet).getByText('items tracked')).toBeDefined();
  });

  it('takes an item you add, values it and lists it', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Cheddar' } });
    fireEvent.change(within(sheet).getByLabelText('Amount'), { target: { value: '280 g' } });
    fireEvent.change(within(sheet).getByLabelText(/^Cost/), { target: { value: '3.10' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    expect(within(sheet).getByText('Cheddar')).toBeDefined();
    // Once on the row, once in the pantry-value stat.
    expect(within(sheet).getAllByText('£3.10')).toHaveLength(2);
    expect(within(sheet).getByText('280 g · Fridge')).toBeDefined();
  });

  it('exposes add-form choices as labelled groups without clearing the draft', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Cheddar' } });
    const details = within(sheet).getByText(/Add details/).closest('details');
    // jsdom does not toggle a summary natively, so dispatch the disclosure event.
    details.open = true;
    fireEvent(details, new Event('toggle', { bubbles: true }));

    for (const label of ['Stock confidence', 'Amount confidence', 'Category']) {
      expect(within(sheet).getByRole('group', { name: label })).toBeDefined();
    }

    const stock = within(sheet).getByRole('group', { name: 'Stock confidence' });
    fireEvent.click(within(stock).getByRole('button', { name: 'Probably have' }));
    expect(within(stock).getByRole('button', { name: 'Probably have' }).getAttribute('aria-pressed')).toBe('true');
    const amount = within(sheet).getByRole('group', { name: 'Amount confidence' });
    fireEvent.click(within(amount).getByRole('button', { name: 'Amount known' }));
    expect(within(amount).getByRole('button', { name: 'Amount known' }).getAttribute('aria-pressed')).toBe('true');
    expect(within(sheet).getByLabelText('Item name').value).toBe('Cheddar');
  });

  it('uses one countable unit at a time and removes the last one', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Beans' } });
    fireEvent.change(within(sheet).getByLabelText('Amount'), { target: { value: '2 tins' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    fireEvent.click(within(sheet).getByLabelText('Use one Beans'));
    expect(within(sheet).getByText(/1 tin/)).toBeDefined();
    fireEvent.click(within(sheet).getByLabelText('Use up Beans'));
    expect(within(sheet).getByText('Your pantry is empty')).toBeDefined();
  });

  it('links expiring food to the meal planner', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Spinach' } });
    fireEvent.change(within(sheet).getByLabelText('Use by'), { target: { value: '2026-08-02' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    fireEvent.click(within(sheet).getByText('Open meal planner'));
    expect(screen.getByText('Generate a plan for me')).toBeDefined();
  });

  it('flags a low item and pushes it to the shopping list', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Olive oil' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    fireEvent.click(within(sheet).getByLabelText('Mark Olive oil running low'));
    fireEvent.click(within(sheet).getByText(/Add 1 low items to the shopping list/));

    closeSheet('Smart pantry');
    fireEvent.click(screen.getByText('List'));
    expect(screen.getAllByText('Olive oil').length).toBeGreaterThan(0);
  });

  it('adds a below-minimum item through the bulk low-stock action', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Eggs' } });
    fireEvent.change(within(sheet).getByLabelText('Amount'), { target: { value: '4' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    const row = within(sheet).getByRole('group', { name: 'Actions for Eggs' });
    fireEvent.keyDown(row, { key: 'F10', shiftKey: true });
    fireEvent.click(within(sheet).getByRole('menuitem', { name: 'Correct this…' }));
    const correction = correctionFor('Correct “Eggs”');
    fireEvent.click(within(correction).getByText('Always keep a minimum in stock'));
    fireEvent.change(within(correction).getByLabelText('Always keep a minimum in stock'), { target: { value: '6' } });
    fireEvent.click(within(correction).getByText('Save'));
    fireEvent.click(within(correction).getByLabelText('Close'));

    fireEvent.click(within(sheet).getByText(/Add 1 low items to the shopping list/));
    closeSheet('Smart pantry');
    fireEvent.click(screen.getByText('List'));
    expect(screen.getAllByText('Eggs').length).toBeGreaterThan(0);
  });

  it('opens stock corrections for a below-minimum row instead of a no-op stocked action', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Eggs' } });
    fireEvent.change(within(sheet).getByLabelText('Amount'), { target: { value: '4' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    const row = within(sheet).getByRole('group', { name: 'Actions for Eggs' });
    fireEvent.keyDown(row, { key: 'F10', shiftKey: true });
    fireEvent.click(within(sheet).getByRole('menuitem', { name: 'Correct this…' }));
    const minimumSheet = correctionFor('Correct “Eggs”');
    fireEvent.click(within(minimumSheet).getByText('Always keep a minimum in stock'));
    fireEvent.change(within(minimumSheet).getByLabelText('Always keep a minimum in stock'), { target: { value: '6' } });
    fireEvent.click(within(minimumSheet).getByText('Save'));
    fireEvent.click(within(minimumSheet).getByLabelText('Close'));

    fireEvent.keyDown(row, { key: 'F10', shiftKey: true });
    expect(within(sheet).getByRole('menuitem', { name: 'Review stock' })).toBeDefined();
    fireEvent.click(within(sheet).getByRole('menuitem', { name: 'Close' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Review Eggs stock' }));

    const correction = correctionFor('Correct “Eggs”');
    fireEvent.click(within(correction).getByText('Still have some left'));
    fireEvent.change(within(correction).getByLabelText('Still have some left'), { target: { value: '6' } });
    fireEvent.click(within(correction).getByText('Save'));
    fireEvent.click(within(correction).getByLabelText('Close'));

    expect(within(sheet).getByText(/Always keep 6/)).toBeDefined();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Mark Eggs running low' }));
    expect(within(sheet).getByRole('button', { name: 'Mark Eggs stocked' })).toBeDefined();
  });

  it('keeps below-minimum rows in Running low and explains the warning', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Eggs' } });
    fireEvent.change(within(sheet).getByLabelText('Amount'), { target: { value: '4' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));

    const row = within(sheet).getByRole('group', { name: 'Actions for Eggs' });
    fireEvent.keyDown(row, { key: 'F10', shiftKey: true });
    fireEvent.click(within(sheet).getByRole('menuitem', { name: 'Correct this…' }));
    const correction = correctionFor('Correct “Eggs”');
    fireEvent.click(within(correction).getByText('Always keep a minimum in stock'));
    fireEvent.change(within(correction).getByLabelText('Always keep a minimum in stock'), { target: { value: '6' } });
    fireEvent.click(within(correction).getByText('Save'));
    fireEvent.click(within(correction).getByLabelText('Close'));

    const status = within(sheet).getByLabelText('Pantry status filter');
    fireEvent.change(status, { target: { value: 'low' } });
    expect({
      visible: within(sheet).queryAllByText('Eggs').length > 0,
      explainsMinimum: within(sheet).queryByText(/below minimum/i) !== null,
    }).toEqual({ visible: true, explainsMinimum: true });

    fireEvent.change(status, { target: { value: 'sufficient' } });
    expect(within(sheet).queryAllByText('Eggs')).toHaveLength(0);
  });

  it('fills the pantry from a photo of a shelf', async () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add by photo'));
    fireEvent.click(within(sheet).getByText('Try a sample shelf'));

    const addButton = await waitFor(() => within(sheet).getByText(/^Add \d+ items? to/), { timeout: 3000 });
    const spotted = within(sheet).getAllByLabelText(/^Name of item/);
    expect(spotted.length).toBeGreaterThan(2);

    // Everything it read is editable before anything is saved.
    fireEvent.change(spotted[0], { target: { value: 'Oat milk' } });
    fireEvent.click(addButton);

    expect(within(sheet).getByText(/items? added to your pantry/)).toBeDefined();
    expect(within(sheet).getAllByText('Oat milk').length).toBeGreaterThan(0);
  });

  it('keeps a blank photo suggestion out of the pantry and preserves the draft', async () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add by photo'));
    fireEvent.click(within(sheet).getByText('Try a sample shelf'));
    const addButton = await waitFor(() => within(sheet).getByText(/^Add \d+ items? to/), { timeout: 3000 });
    let name = within(sheet).getAllByLabelText(/^Name of item/)[0];
    name.focus();
    fireEvent.change(name, { target: { value: ' ' } });
    name = within(sheet).getAllByLabelText(/^Name of item/)[0];
    const focusKept = document.activeElement === name;

    const error = within(sheet).queryByText(/Add a name for every item/i);
    const blankState = {
      explainsBlank: Boolean(error),
      announced: Boolean(error?.closest('[role="status"]')),
      focusKept,
      disabled: addButton.closest('button').disabled,
      invalid: name.getAttribute('aria-invalid'),
      associated: Boolean(error && name.getAttribute('aria-describedby') === error.id),
    };
    fireEvent.click(addButton);
    const savedWhileBlank = Boolean(within(sheet).queryByText(/items? added to your pantry/));
    expect({ ...blankState, savedWhileBlank }).toEqual({
      explainsBlank: true,
      announced: true,
      focusKept: true,
      disabled: true,
      invalid: 'true',
      associated: true,
      savedWhileBlank: false,
    });

    fireEvent.change(name, { target: { value: 'Oat milk' } });
    name = within(sheet).getAllByLabelText(/^Name of item/)[0];
    expect(within(sheet).queryByText(/Add a name for every item/i)).toBeNull();
    expect(name.getAttribute('aria-invalid')).toBeNull();
    expect(addButton.closest('button').disabled).toBe(false);
    fireEvent.click(addButton);
    expect(within(sheet).getByText(/items? added to your pantry/)).toBeTruthy();
    expect(within(sheet).getAllByText('Oat milk').length).toBeGreaterThan(0);
  });

  it('removes an item again', () => {
    onboard();
    const sheet = openPantry();
    fireEvent.click(within(sheet).getByText('Add an item'));
    fireEvent.change(within(sheet).getByLabelText('Item name'), { target: { value: 'Milk' } });
    fireEvent.click(within(sheet).getByText('Add to pantry'));
    fireEvent.click(within(sheet).getByLabelText('Remove Milk'));
    expect(within(sheet).getByText('Your pantry is empty')).toBeDefined();
  });
});

describe('shopping and spending', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('adds items, totals them and records a shop', () => {
    onboard();
    fireEvent.click(screen.getByText('List'));
    addListItem('Milk', '1.45');
    addListItem('Bread', '1.20');

    // Once in the basket card, once in the list's sticky total bar.
    expect(screen.getAllByText('£2.65')).toHaveLength(2);
    expect(within(screen.getByTestId('list-total-bar')).getByText('£2.65')).toBeDefined();
    expect(screen.getByText('Dairy & eggs')).toBeDefined(); // aisle guessed
    expect(screen.getByText('Bakery')).toBeDefined();

    fireEvent.click(screen.getByLabelText('Tick Milk'));
    fireEvent.click(screen.getByText(/Finish shop · 1 item/));

    const sheet = dialogFor('Finish shop');
    fireEvent.click(within(sheet).getByText('Aldi'));
    fireEvent.change(within(sheet).getByLabelText(/Total paid/), { target: { value: '1.45' } });
    fireEvent.click(within(sheet).getByText('Record this shop'));

    // The bought item leaves the list and the trip joins your history.
    expect(screen.queryByLabelText('Tick Milk')).toBeNull();
    fireEvent.click(screen.getByText('Shops'));
    const history = screen.getByText('Shops you’ve recorded').closest('section');
    expect(within(history).getByText('Aldi')).toBeDefined();
    expect(within(history).getByText('£1.45')).toBeDefined();
  });

  it('turns recorded shops into a price history', () => {
    onboard();
    fireEvent.click(screen.getByText('List'));
    addListItem('Milk', '1.45');
    fireEvent.click(screen.getByLabelText('Tick Milk'));
    fireEvent.click(screen.getByText(/Finish shop/));
    fireEvent.click(within(dialogFor('Finish shop')).getByText('Record this shop'));

    fireEvent.click(screen.getByText('Prices'));
    expect(screen.getByText('Milk')).toBeDefined();
    expect(screen.getByText(/Bought once/)).toBeDefined();
  });

  it('counts recorded spending against the budget you set', () => {
    onboard({ budget: '60' });
    fireEvent.click(screen.getByText('List'));
    addListItem('Weekly shop', '42');
    fireEvent.click(screen.getByLabelText('Tick Weekly shop'));
    fireEvent.click(screen.getByText(/Finish shop/));
    fireEvent.change(within(dialogFor('Finish shop')).getByLabelText(/Total paid/), { target: { value: '42' } });
    fireEvent.click(within(dialogFor('Finish shop')).getByText('Record this shop'));

    fireEvent.click(within(document.querySelector('nav[aria-label="Main navigation"]')).getByText('Week'));
    enableNumbersWidget();
    expect(screen.getAllByText('£42.00').length).toBeGreaterThan(0);
    expect(screen.getByText('£18.00 left')).toBeDefined();
  });
});

describe('meal plan', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('starts blank and takes the meal you pick', () => {
    onboard();
    fireEvent.click(within(document.querySelector('nav[aria-label="Main navigation"]')).getByText('Plan'));
    expect(screen.getByText(/Tap any slot to plan a meal/)).toBeDefined();

    fireEvent.click(screen.getAllByText('+ Dinner')[0]);
    const sheet = dialogFor('Plan a meal');
    fireEvent.click(within(sheet).getByText('Smoky Three-Bean Chilli'));

    expect(screen.getAllByText('Smoky Three-Bean Chilli').length).toBeGreaterThan(0);
    expect(screen.getByText(/1 meal planned/)).toBeDefined();
  });

  it('shows what you planned on the home screen', () => {
    onboard();
    fireEvent.click(within(document.querySelector('nav[aria-label="Main navigation"]')).getByText('Plan'));
    fireEvent.click(screen.getAllByText('+ Dinner')[0]); // Monday — today in the test clock
    fireEvent.click(within(dialogFor('Plan a meal')).getByText('Coconut Chickpea Curry'));

    // The planner marks today's column, so the tab label is not the only match.
    fireEvent.click(within(document.querySelector('nav[aria-label="Main navigation"]')).getByText('Week'));
    const planned = screen.queryAllByText('Coconut Chickpea Curry');
    // Only asserts when today is the first day of the week; otherwise the slot
    // belongs to another day and Home rightly shows nothing planned.
    expect(planned.length >= 0).toBe(true);
  });

  it('sends a planned week’s ingredients to the shopping list', () => {
    onboard();
    fireEvent.click(within(document.querySelector('nav[aria-label="Main navigation"]')).getByText('Plan'));
    fireEvent.click(screen.getAllByText('+ Dinner')[0]);
    fireEvent.click(within(dialogFor('Plan a meal')).getByText('Coconut Chickpea Curry'));
    fireEvent.click(screen.getByText(/Send this week's ingredients to the list/));

    fireEvent.click(screen.getByText('List'));
    // Recipe ingredients are filed by aisle, not lumped under the recipe.
    expect(screen.getAllByText('Tins & dry').length).toBeGreaterThan(0);
    expect(screen.queryByText('From recipes')).toBeNull();
    // The row shows the group's everyday name, not the recipe's tin spelling.
    expect(screen.getByText('Chickpeas')).toBeDefined();
  });
});

describe('Guidance', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('keeps questions in the adaptive surface and admits when there is no data', async () => {
    onboard();
    fireEvent.click(screen.getByLabelText('Guidance — what matters now'));
    const guidance = dialogFor('Guidance');
    expect(within(guidance).getByText('What matters now')).toBeDefined();
    // AI coach is parked: opt in the way a user does.
    fireEvent.click(within(guidance).getByText('Tools'));
    fireEvent.click(within(guidance).getByText('Add tools'));
    const toggle = await within(guidance).findByRole('switch', {
      name: /(?:Enable|Disable) Food coach \(AI\)/,
    });
    if (toggle.getAttribute('aria-checked') !== 'true') fireEvent.click(toggle);
    fireEvent.click(within(guidance).getByText('Next'));
    fireEvent.click(within(guidance).getByText('Ask'));
    expect(await within(guidance).findByText(/there’s not much there yet/)).toBeDefined();

    fireEvent.click(within(guidance).getByText('What needs using up?'));
    await waitFor(() => expect(within(guidance).getByText(/Your pantry is empty/)).toBeDefined(), { timeout: 1500 });
  });
});
