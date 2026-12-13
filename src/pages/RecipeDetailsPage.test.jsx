// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { FavoritesProvider } from '../context/FavoritesContext.jsx';
import RecipeDetailsPage from './RecipeDetailsPage.jsx';

const MEAL_ID = '53000';
const meal = {
  idMeal: MEAL_ID,
  strMeal: 'Garden pasta',
  strMealThumb: 'https://example.com/garden-pasta.jpg',
  strCategory: 'Pasta',
  strArea: 'Italian',
  strInstructions: 'Boil the pasta.\nServe with tomatoes.',
  strIngredient1: 'Pasta',
  strMeasure1: '200 g',
  strIngredient2: 'Tomatoes',
  strMeasure2: '3',
  strIngredient3: '',
  strMeasure3: '',
};

function responseWithMeals(meals) {
  return {
    ok: true,
    json: async () => ({ meals }),
  };
}

function renderRecipeDetails() {
  return render(
    <MemoryRouter
      initialEntries={[`/recipes/${MEAL_ID}`]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <FavoritesProvider>
        <Routes>
          <Route path="/recipes/:id" element={<RecipeDetailsPage />} />
          <Route path="/recipes" element={<p>Recipe list</p>} />
        </Routes>
      </FavoritesProvider>
    </MemoryRouter>,
  );
}

describe('RecipeDetailsPage', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('displays recipe details and lets the user save it as a favorite', async () => {
    const fetchMock = vi.fn().mockResolvedValue(responseWithMeals([meal]));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    renderRecipeDetails();

    expect(await screen.findByRole('heading', { level: 1, name: 'Garden pasta' })).toBeTruthy();
    expect(screen.getByRole('img', { name: 'Garden pasta' }).getAttribute('src')).toBe(meal.strMealThumb);
    expect(screen.getByText('Pasta', { selector: 'dd' })).toBeTruthy();
    expect(screen.getByText('Italian')).toBeTruthy();
    expect(screen.getByText(/Boil the pasta\./)).toBeTruthy();

    const ingredients = within(screen.getByRole('list', { name: 'Ingredients' })).getAllByRole('listitem');
    expect(ingredients).toHaveLength(2);
    expect(ingredients[0].textContent).toContain('200 g');
    expect(ingredients[0].textContent).toContain('Pasta');
    expect(ingredients[1].textContent).toContain('Tomatoes');

    const favoriteButton = screen.getByRole('button', { name: 'Add Garden pasta to favorites' });
    await user.click(favoriteButton);
    expect(screen.getByRole('button', { name: 'Remove Garden pasta from favorites' }).getAttribute('aria-pressed')).toBe('true');
    expect(fetchMock).toHaveBeenCalledWith(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${MEAL_ID}`,
      expect.objectContaining({ signal: expect.anything() }),
    );
  });

  it('shows a readable network error and retries the request', async () => {
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new TypeError('Network unavailable'))
      .mockResolvedValueOnce(responseWithMeals([meal]));
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();

    renderRecipeDetails();

    expect((await screen.findByRole('alert')).textContent).toContain('Network unavailable');
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Garden pasta' })).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows a not-found message and a link back to recipes for an empty API result', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(responseWithMeals(null)));

    renderRecipeDetails();

    expect(await screen.findByRole('heading', { level: 1, name: 'Recipe not found' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('unavailable');
    expect(screen.getByRole('link', { name: 'Browse recipes' }).getAttribute('href')).toBe('/recipes');
  });
});
