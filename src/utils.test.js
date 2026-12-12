import { describe, expect, it } from 'vitest';
import { sortMeals } from './utils.js';

const meals = [{ strMeal: 'zucchini' }, { strMeal: 'Apple' }, { strMeal: 'banana' }];

describe('sortMeals', () => {
  it('sorts names A–Z without changing the input array', () => {
    expect(sortMeals(meals, 'asc').map(({ strMeal }) => strMeal)).toEqual(['Apple', 'banana', 'zucchini']);
    expect(meals[0].strMeal).toBe('zucchini');
  });

  it('sorts names Z–A', () => {
    expect(sortMeals(meals, 'desc').map(({ strMeal }) => strMeal)).toEqual(['zucchini', 'banana', 'Apple']);
  });
});
