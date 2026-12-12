// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import AddRecipePage from './AddRecipePage.jsx';

describe('AddRecipePage', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('shows field errors, enables a valid form, and saves a recipe', async () => {
    const user = userEvent.setup();
    render(<AddRecipePage />);

    const saveButton = screen.getByRole('button', { name: 'Save recipe' });
    expect(saveButton.disabled).toBe(true);

    const nameInput = screen.getByRole('textbox', { name: 'Recipe name' });
    await user.click(nameInput);
    await user.tab();
    expect(screen.getByText('Enter a recipe name.')).toBeTruthy();
    expect(nameInput.getAttribute('aria-describedby')).toBe('recipe-name-error');

    await user.type(nameInput, 'Garden pasta');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Category' }), 'Pasta');
    await user.type(screen.getByRole('textbox', { name: 'Ingredients (one per line)' }), 'Pasta{enter}Tomatoes');
    await user.type(screen.getByRole('textbox', { name: 'Instructions' }), 'Boil pasta and mix with tomatoes.');

    expect(saveButton.disabled).toBe(false);
    await user.click(saveButton);

    expect(screen.getByRole('status').textContent).toBe('Your recipe was saved.');
    expect(screen.getByRole('heading', { name: 'Garden pasta' })).toBeTruthy();
    expect(screen.getByText('Pasta', { selector: '.saved-recipe-item p' })).toBeTruthy();
    await waitFor(() => {
      const saved = JSON.parse(window.localStorage.getItem('recipe-finder-user-recipes'));
      expect(saved).toHaveLength(1);
      expect(saved[0]).toMatchObject({
        name: 'Garden pasta',
        category: 'Pasta',
        ingredients: ['Pasta', 'Tomatoes'],
      });
    });
    expect(nameInput.value).toBe('');

    await user.click(screen.getByRole('button', { name: 'Delete Garden pasta' }));
    let confirmation = screen.getByRole('dialog', { name: 'Delete this recipe?' });
    expect(confirmation.textContent).toContain('Garden pasta');
    await user.click(within(confirmation).getByRole('button', { name: 'Cancel' }));
    expect(screen.getByRole('heading', { name: 'Garden pasta' })).toBeTruthy();
    expect(JSON.parse(window.localStorage.getItem('recipe-finder-user-recipes'))).toHaveLength(1);

    await user.click(screen.getByRole('button', { name: 'Delete Garden pasta' }));
    confirmation = screen.getByRole('dialog', { name: 'Delete this recipe?' });
    await user.click(within(confirmation).getByRole('button', { name: 'Delete', exact: true }));
    expect(screen.getByText('No recipes added yet.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Your saved recipes' }));
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('recipe-finder-user-recipes'))).toEqual([]);
    });
  });
});
