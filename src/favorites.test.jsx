// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import FavoriteButton from './components/FavoriteButton.jsx';
import { FavoritesProvider } from './context/FavoritesContext.jsx';
import { useFavorites } from './context/useFavorites.js';
import FavoritesPage from './pages/FavoritesPage.jsx';

const meal = {
  idMeal: '12345',
  strMeal: 'Test Arepa',
  strMealThumb: 'https://example.com/arepa.jpg',
};

function FavoritesProbe() {
  const { favorites, addFavorite, removeFavorite } = useFavorites();
  return (
    <div>
      <output aria-label="Favorite count">{favorites.length}</output>
      <button type="button" onClick={() => addFavorite(meal)}>Add test meal</button>
      <button type="button" onClick={() => removeFavorite(meal.idMeal)}>Remove test meal</button>
    </div>
  );
}

function renderWithFavorites(ui) {
  return render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <FavoritesProvider>{ui}</FavoritesProvider>
    </MemoryRouter>,
  );
}

describe('favorites', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('adds and removes a recipe and persists each update', async () => {
    const user = userEvent.setup();
    renderWithFavorites(<FavoritesProbe />);

    await user.click(screen.getByRole('button', { name: 'Add test meal' }));
    expect(screen.getByLabelText('Favorite count').textContent).toBe('1');
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('recipe-finder-favorites'))).toEqual([meal]);
    });

    await user.click(screen.getByRole('button', { name: 'Add test meal' }));
    expect(screen.getByLabelText('Favorite count').textContent).toBe('1');

    await user.click(screen.getByRole('button', { name: 'Remove test meal' }));
    expect(screen.getByLabelText('Favorite count').textContent).toBe('0');
    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('recipe-finder-favorites'))).toEqual([]);
    });
  });

  it('restores favorites saved in localStorage', () => {
    window.localStorage.setItem('recipe-finder-favorites', JSON.stringify([meal]));
    renderWithFavorites(<FavoritesProbe />);
    expect(screen.getByLabelText('Favorite count').textContent).toBe('1');
  });

  it('recovers from malformed stored JSON', () => {
    window.localStorage.setItem('recipe-finder-favorites', '{not valid JSON');
    renderWithFavorites(<FavoritesProbe />);
    expect(screen.getByLabelText('Favorite count').textContent).toBe('0');
  });

  it('keeps the UI usable when localStorage reads throw', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage is unavailable');
    });
    const user = userEvent.setup();
    renderWithFavorites(<FavoritesProbe />);

    await user.click(screen.getByRole('button', { name: 'Add test meal' }));
    expect(screen.getByLabelText('Favorite count').textContent).toBe('1');
  });

  it('exposes the save state on the recipe button', async () => {
    const user = userEvent.setup();
    renderWithFavorites(<FavoriteButton meal={meal} />);
    const saveButton = screen.getByRole('button', { name: 'Add Test Arepa to favorites' });
    expect(saveButton.getAttribute('aria-pressed')).toBe('false');

    await user.click(saveButton);
    const removeButton = screen.getByRole('button', { name: 'Remove Test Arepa from favorites' });
    expect(removeButton.getAttribute('aria-pressed')).toBe('true');
  });

  it('shows saved recipes and returns to an empty state after removal', async () => {
    window.localStorage.setItem('recipe-finder-favorites', JSON.stringify([meal]));
    const user = userEvent.setup();
    renderWithFavorites(<FavoritesPage />);

    expect(screen.getByRole('heading', { name: 'Favorites' })).toBeTruthy();
    expect(screen.getByText('Test Arepa')).toBeTruthy();
    expect(document.querySelector('.recipe-card img')?.getAttribute('src')).toBe(meal.strMealThumb);

    await user.click(screen.getByRole('button', { name: 'Remove Test Arepa from favorites' }));
    expect(screen.getByText("You haven't saved any favorite recipes yet.")).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse recipes' }).getAttribute('href')).toBe('/recipes');
  });

  it('shows a browse link when there are no favorites', () => {
    renderWithFavorites(<FavoritesPage />);
    expect(screen.getByText("You haven't saved any favorite recipes yet.")).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Browse recipes' }).getAttribute('href')).toBe('/recipes');
  });
});
