import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { AppProvider } from '../src/lib/store.jsx';
import FoodDetail from '../src/components/FoodDetail.jsx';

const food = {
  id: 'test-oats', name: 'Test oats', unit: 'g', per100: { kcal: 400 },
  servings: [{ label: 'One scoop', grams: 40 }],
};

function openPortion(props = { food }) {
  const save = vi.fn();
  render(
    <AppProvider>
      <FoodDetail {...props} defaultMeal="breakfast" onSave={save} />
    </AppProvider>,
  );
  return save;
}

const change = (field, value) => fireEvent.change(field, { target: { value } });
const increase = () => fireEvent.click(screen.getByLabelText(/^Increase /));
const decrease = () => fireEvent.click(screen.getByLabelText(/^Decrease /));

describe('diary portion editor', () => {
  afterEach(cleanup);

  it('multiplies the original weighed serving even after several count changes', () => {
    const save = openPortion();
    const weight = screen.getByLabelText(/Weigh it/);
    change(weight, '37');
    increase();
    expect(weight.value).toBe('74');
    increase();
    expect(weight.value).toBe('111');
    expect(screen.getByLabelText('Portion weight').getAttribute('aria-valuetext')).toBe('111 g');
    decrease();
    expect(weight.value).toBe('74');
    decrease();
    expect(weight.value).toBe('37');
    increase();
    fireEvent.click(screen.getByText('Add 296 kcal to Breakfast'));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ grams: 74, meal: 'breakfast', servingLabel: '74 g' }));
  });

  it('uses a fresh base for typed decimals, the slider and a new serving choice', () => {
    const save = openPortion();
    const weight = screen.getByLabelText(/Weigh it/);
    increase();
    change(weight, '37.5');
    increase();
    expect(weight.value).toBe('75');
    expect(weight.validity.valid).toBe(true);
    increase();
    expect(screen.getByLabelText('Portion weight').getAttribute('aria-valuetext')).toBe('112.5 g');
    change(screen.getByLabelText('Portion weight'), '65');
    increase();
    increase();
    expect(weight.value).toBe('195');
    fireEvent.click(screen.getByText('One scoop'));
    expect(weight.value).toBe('40');
    increase();
    fireEvent.click(screen.getByText('Add 320 kcal to Breakfast'));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ grams: 80, servingLabel: '2 × One scoop' }));
  });

  it('keeps an invalid edit out of the diary and preserves the meal and time on correction', () => {
    const save = openPortion({ entry: { ...food, unit: 'ml', grams: 80, meal: 'lunch', time: '12:30' } });
    const weight = screen.getByLabelText(/Weigh it/);
    fireEvent.click(screen.getByText('Dinner'));
    change(screen.getByLabelText('Time eaten'), '19:15');
    for (const value of ['', '0', '-5']) {
      change(weight, value);
      expect(weight.value).toBe(value);
      expect(screen.getByLabelText('Portion weight').getAttribute('aria-valuetext')).toBe('No valid weight');
      fireEvent.click(screen.getByText('Save changes'));
      expect(save).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(weight);
      expect(weight.getAttribute('aria-invalid')).toBe('true');
      const error = screen.getByRole('alert');
      expect(error.textContent).toContain('ml');
      expect(weight.getAttribute('aria-describedby')).toBe(error.id);
    }
    change(weight, '42.5');
    expect(weight.validity.valid).toBe(true);
    expect(screen.getByLabelText('Portion weight').getAttribute('aria-valuetext')).toBe('42.5 ml');
    expect(weight.hasAttribute('aria-invalid')).toBe(false);
    expect(weight.hasAttribute('aria-describedby')).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(screen.getByText('Save changes'));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({ grams: 42.5, servingLabel: '42.5 ml', meal: 'dinner', time: '19:15' });
  });

  it('saves a quick entry without a measured serving', () => {
    const save = openPortion({ entry: { name: 'Quick add', nutrients: { kcal: 120 }, time: '08:00' } });
    change(screen.getByLabelText(/^Calories/), '140');
    fireEvent.click(screen.getByText('Save changes'));
    expect(save).toHaveBeenCalledWith({
      meal: 'breakfast', time: '08:00', nutrients: { kcal: 140, protein: null, carbs: null, fat: null },
    });
  });

  it('keeps a quick edit open until calories and optional grams are valid', () => {
    const save = openPortion({ entry: { name: 'Quick add', nutrients: { kcal: 120, carbs: 14 }, time: '08:00' } });
    const calories = screen.getByLabelText(/^Calories/);
    const fat = screen.getByLabelText(/^Fat/);
    const submit = () => fireEvent.click(screen.getByText('Save changes'));
    fireEvent.click(screen.getByText('Dinner'));
    change(screen.getByLabelText('Time eaten'), '19:15');
    change(fat, '-3');
    for (const value of ['', '0', '-1']) {
      change(calories, value);
      submit();
      expect(save).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(calories);
      expect(calories.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
    }
    change(calories, '142');
    submit();
    expect(save).not.toHaveBeenCalled();
    expect(calories.validity.valid).toBe(true);
    expect(document.activeElement).toBe(fat);
    expect(fat.value).toBe('-3');
    expect(fat.getAttribute('aria-invalid')).toBe('true');
    expect(fat.getAttribute('aria-describedby')).toBe(screen.getByRole('alert').id);
    change(fat, '0');
    expect(fat.hasAttribute('aria-invalid')).toBe(false);
    expect(screen.queryByRole('alert')).toBeNull();
    submit();
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith({
      meal: 'dinner', time: '19:15', nutrients: { kcal: 142, protein: null, carbs: 14, fat: 0 },
    });
  });
});
