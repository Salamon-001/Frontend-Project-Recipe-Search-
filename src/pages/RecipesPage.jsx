import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import { getCategories, getMealsByCategory, searchMeals } from '../api/mealDb.js';
import { sortMeals } from '../utils.js';

const DEBOUNCE_MS = 350;

export default function RecipesPage() {
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal)
      .then(setCategories)
      .catch((cause) => { if (cause.name !== 'AbortError') setError(cause.message); });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        // Name search is global, so combine category and name locally when both are set.
        const results = category && !query.trim()
          ? await getMealsByCategory(category, controller.signal)
          : await searchMeals(query.trim(), controller.signal);
        setMeals(category && query.trim()
          ? results.filter((meal) => meal.strCategory === category)
          : results);
      } catch (cause) {
        if (cause.name !== 'AbortError') setError(cause.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, query.trim() ? DEBOUNCE_MS : 0);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [category, query, reloadKey]);

  const sortedMeals = useMemo(() => sortMeals(meals, sortDirection), [meals, sortDirection]);

  return (
    <Page title="Recipes" description="Search TheMealDB recipes, narrow the list by category, and sort the results.">
      <div className="recipe-controls" aria-label="Recipe search and filters">
        <label className="field">
          <span>Search recipes</span>
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘chicken’" />
        </label>
        <label className="field">
          <span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.idCategory} value={item.strCategory}>{item.strCategory}</option>)}
          </select>
        </label>
        <label className="field">
          <span>Sort by name</span>
          <select value={sortDirection} onChange={(event) => setSortDirection(event.target.value)}>
            <option value="asc">A–Z</option>
            <option value="desc">Z–A</option>
          </select>
        </label>
      </div>

      {loading && <p className="status" role="status">Loading recipes…</p>}
      {error && <div className="error-panel" role="alert"><p>{error}</p><button type="button" onClick={() => setReloadKey((key) => key + 1)}>Try again</button></div>}
      {!loading && !error && sortedMeals.length === 0 && <p className="status" role="status">No recipes found. Try another search or category.</p>}
      {!loading && !error && sortedMeals.length > 0 && (
        <ul className="recipe-grid" aria-label="Recipes">
          {sortedMeals.map((meal) => (
            <li className="recipe-card" key={meal.idMeal}>
              <Link to={`/recipes/${meal.idMeal}`} className="recipe-card-link">
                <img src={meal.strMealThumb} alt="" loading="lazy" />
                <span>{meal.strMeal}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p className="api-note">Recipe data provided by TheMealDB. Results reflect the free API catalog.</p>
    </Page>
  );
}
