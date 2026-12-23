import { describe, expect, it } from 'vitest';
import { forqSnapshot } from '../src/lib/pulse.js';

const TODAY = '2026-08-22';
const NOW = new Date('2026-08-22T12:00:00');
const shop = (date, name, price = 2) => ({ date, store: 'Tesco', items: [{ name, price }] });
const eggsShops = [
  shop('2026-08-01', 'Eggs', 2.1),
  shop('2026-08-08', 'Eggs', 2.2),
  shop('2026-08-15', 'Eggs', 2.3),
];
const state = (over = {}) => ({
  day: TODAY, shops: eggsShops, pantry: [], shoppingList: [], plan: {}, cooked: [], waste: [], ...over,
});

describe('Pulse snapshot', () => {
  it('reports a staple bought on a rhythm as due once its cadence has elapsed', () => {
    const snap = forqSnapshot(state(), { now: NOW });
    expect(snap.app).toBe('forq');
    expect(snap.day).toBe(TODAY);
    expect(snap.timestamp).toBe(NOW.toISOString());
    expect(snap.shopping.recurringDue).toEqual([{ name: 'Eggs', since: 7, cadence: 7 }]);
  });

  it('does not report a staple that is already on the shopping list', () => {
    const snap = forqSnapshot(state({ shoppingList: [{ id: 's1', name: 'Eggs', checked: false }] }), { now: NOW });
    expect(snap.shopping.recurringDue).toEqual([]);
  });

  it('does not report a staple that is already in the pantry', () => {
    const snap = forqSnapshot(state({ pantry: [{ id: 'p1', name: 'Eggs', qty: '6' }] }), { now: NOW });
    expect(snap.shopping.recurringDue).toEqual([]);
  });

  it('matches list spellings through the shared product key', () => {
    const milkShops = [
      shop('2026-08-01', 'Milk', 1.2),
      shop('2026-08-08', 'Milk', 1.3),
      shop('2026-08-15', 'Milk', 1.4),
    ];
    expect(forqSnapshot(state({ shops: milkShops }), { now: NOW }).shopping.recurringDue)
      .toEqual([{ name: 'Milk', since: 7, cadence: 7 }]);
    const onList = forqSnapshot(state({ shops: milkShops, shoppingList: [{ id: 's1', name: 'Milk', checked: false }] }), { now: NOW });
    expect(onList.shopping.recurringDue).toEqual([]);
  });

  it('uses the resolved day when the state carries none', () => {
    const snap = forqSnapshot({ shops: eggsShops, pantry: [], shoppingList: [], plan: {}, cooked: [], waste: [] }, { now: NOW });
    expect(snap.day).toBe(TODAY);
    expect(snap.shopping.recurringDue).toEqual([{ name: 'Eggs', since: 7, cadence: 7 }]);
  });

  it('ignores undated shops instead of throwing', () => {
    const shops = [...eggsShops, { store: 'Corner', items: [{ name: 'Milk', price: 1.5 }] }];
    expect(() => forqSnapshot(state({ shops }), { now: NOW })).not.toThrow();
    expect(forqSnapshot(state({ shops }), { now: NOW }).shopping.recurringDue)
      .toEqual([{ name: 'Eggs', since: 7, cadence: 7 }]);
  });

  it('summarises plan, list, pantry and spending from the same state', () => {
    const snap = forqSnapshot(state({
      plan: { [TODAY]: { dinner: 'r1', lunch: 'r2' } },
      shoppingList: [{ id: 's1', name: 'Bread', price: 1.2, checked: true }, { id: 's2', name: 'Milk', price: 1.5 }],
      pantry: [{ id: 'p1', name: 'Eggs', qty: '6', cost: 2.4, expiry: '2026-08-24' }],
      shops: [
        { ...eggsShops[0], total: 2.1 },
        { ...eggsShops[1], total: 2.2 },
        { ...eggsShops[2], total: 2.3 },
        { date: '2026-08-21', store: 'Tesco', total: 12.5, items: [] },
      ],
      cooked: [{ date: TODAY, recipeId: 'r1' }],
      weeklyBudget: 40,
      monthlyBudget: 160,
    }), { now: NOW });
    expect(snap.mealPlan.plannedMeals).toBe(2);
    expect(snap.shopping.listItems).toBe(2);
    expect(snap.shopping.ticked).toBe(1);
    expect(snap.shopping.estimatedTotal).toBe(2.7);
    expect(snap.shopping.recurringDue).toEqual([]);
    expect(snap.pantry.items).toBe(1);
    expect(snap.pantry.value).toBe(2.4);
    expect(snap.pantry.expiringSoon).toBe(1);
    expect(snap.pantry.expiringNames).toEqual(['Eggs']);
    expect(snap.spending.thisWeek).toBe(12.5);
    expect(snap.spending.thisMonth).toBe(19.1);
    expect(snap.spending.weeklyBudget).toBe(40);
    expect(snap.spending.monthlyBudget).toBe(160);
    expect(snap.cookedToday).toBe(1);
  });
});
