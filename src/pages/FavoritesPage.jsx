import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
import RecipeCard from '../components/RecipeCard.jsx';
import { useFavorites } from '../context/useFavorites.js';

export default function FavoritesPage() {
  const { favorites } = useFavorites();

  return (
    <Page title="Favorites" description="Recipes you have saved for later.">
      {favorites.length === 0 ? (
        <div className="empty-favorites">
          <p>You haven&apos;t saved any favorite recipes yet.</p>
          <Link className="text-link" to="/recipes">Browse recipes</Link>
        </div>
      ) : (
        <ul className="recipe-grid" aria-label="Favorite recipes">
          {favorites.map((meal) => <RecipeCard key={meal.idMeal} meal={meal} />)}
        </ul>
      )}
    </Page>
  );
}
