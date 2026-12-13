import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getMealById } from '../api/mealDb.js';
import FavoriteButton from '../components/FavoriteButton.jsx';
import Page from '../components/Page.jsx';

const INGREDIENT_COUNT = 20;

function getIngredients(meal) {
  return Array.from({ length: INGREDIENT_COUNT }, (_, index) => {
    const number = index + 1;
    return {
      name: meal[`strIngredient${number}`]?.trim(),
      measure: meal[`strMeasure${number}`]?.trim(),
    };
  }).filter(({ name }) => name);
}

export default function RecipeDetailsPage() {
  const { id } = useParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState(null);
  const loading = !result || result.id !== id || result.reloadKey !== reloadKey;

  useEffect(() => {
    const controller = new AbortController();

    getMealById(id, controller.signal)
      .then((meals) => {
        if (controller.signal.aborted) return;
        const foundMeal = meals[0] ?? null;
        setResult({
          id,
          reloadKey,
          status: foundMeal ? 'success' : 'not-found',
          meal: foundMeal,
        });
      })
      .catch((cause) => {
        if (controller.signal.aborted || cause?.name === 'AbortError') return;
        setResult({
          id,
          reloadKey,
          status: 'error',
          error: cause instanceof Error ? cause.message : 'Please try again.',
        });
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  const error = result?.id === id && result?.reloadKey === reloadKey && result.status === 'error'
    ? result.error
    : '';
  const meal = result?.id === id && result?.reloadKey === reloadKey && result.status === 'success'
    ? result.meal
    : null;

  if (loading) {
    return (
      <Page title="Loading recipe" description="Please wait while the recipe details load.">
        <p className="status" role="status">Loading recipe...</p>
      </Page>
    );
  }

  if (error) {
    return (
      <Page title="Unable to load recipe" description="We could not load this recipe. Check your connection and try again.">
        <div className="error-panel" role="alert">
          <p>{error}</p>
          <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button>
        </div>
      </Page>
    );
  }

  if (!meal) {
    return (
      <Page title="Recipe not found" description="We could not find a recipe with that ID.">
        <p className="status" role="status">This recipe may have been removed or is unavailable.</p>
        <Link className="text-link" to="/recipes">Browse recipes</Link>
      </Page>
    );
  }

  const ingredients = getIngredients(meal);
  const description = [meal.strCategory, meal.strArea].filter(Boolean).join(' · ');

  return (
    <Page title={meal.strMeal} description={description || 'Recipe details'}>
      <div className="recipe-details">
        {meal.strMealThumb && (
          <img className="recipe-details-image" src={meal.strMealThumb} alt={meal.strMeal} />
        )}

        <dl className="recipe-meta">
          <div>
            <dt>Category</dt>
            <dd>{meal.strCategory || 'Not specified'}</dd>
          </div>
          <div>
            <dt>Region</dt>
            <dd>{meal.strArea || 'Not specified'}</dd>
          </div>
        </dl>

        <FavoriteButton meal={meal} />

        <section className="recipe-details-section" aria-labelledby="recipe-ingredients-title">
          <h2 id="recipe-ingredients-title">Ingredients</h2>
          {ingredients.length > 0 ? (
            <ul className="recipe-ingredients" aria-labelledby="recipe-ingredients-title">
              {ingredients.map(({ name, measure }, index) => (
                <li key={`${name}-${index}`}>
                  {measure && <span className="ingredient-measure">{measure}</span>}
                  {measure ? ' ' : ''}{name}
                </li>
              ))}
            </ul>
          ) : (
            <p>Ingredient information is unavailable.</p>
          )}
        </section>

        <section className="recipe-details-section" aria-labelledby="recipe-instructions-title">
          <h2 id="recipe-instructions-title">Instructions</h2>
          <p className="recipe-instructions">
            {meal.strInstructions || 'Instructions are unavailable.'}
          </p>
        </section>
      </div>
    </Page>
  );
}
