import { describe, expect, it } from 'vitest';
import { validateRecipe } from './validateRecipe.js';

const validRecipe = {
  name: 'Garden pasta',
  category: 'Pasta',
  area: 'Italian',
  ingredients: 'Pasta\nTomatoes',
  instructions: 'Boil the pasta and mix it with the tomatoes.',
  imageUrl: 'https://example.com/pasta.jpg',
};

describe('validateRecipe', () => {
  it('accepts a valid recipe', () => {
    expect(validateRecipe(validRecipe)).toEqual({});
  });

  it('requires a recipe name', () => {
    expect(validateRecipe({ ...validRecipe, name: '' }).name).toBe('Enter a recipe name.');
  });

  it('requires instructions with at least 20 characters', () => {
    expect(validateRecipe({ ...validRecipe, instructions: 'Cook it.' }).instructions)
      .toBe('Instructions must be at least 20 characters.');
  });

  it('rejects invalid image URLs', () => {
    expect(validateRecipe({ ...validRecipe, imageUrl: 'javascript:alert(1)' }).imageUrl)
      .toBe('Enter a valid http or https URL.');
  });

  it('requires at least two non-empty ingredients', () => {
    expect(validateRecipe({ ...validRecipe, ingredients: 'Pasta\n \n' }).ingredients)
      .toBe('Enter at least 2 ingredients, one per line.');
  });
});
