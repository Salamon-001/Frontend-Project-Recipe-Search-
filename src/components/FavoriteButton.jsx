import { useFavorites } from '../context/FavoritesContext.jsx';

export default function FavoriteButton({ meal }) {
  const { addFavorite, removeFavorite, isFavorite } = useFavorites();
  const saved = isFavorite(meal.idMeal);

  function handleClick() {
    if (saved) removeFavorite(meal.idMeal);
    else addFavorite(meal);
  }

  return (
    <button
      className="favorite-toggle"
      type="button"
      aria-label={`${saved ? 'Remove' : 'Add'} ${meal.strMeal} ${saved ? 'from' : 'to'} favorites`}
      aria-pressed={saved}
      onClick={handleClick}
    >
      <span aria-hidden="true">{saved ? '♥' : '♡'}</span>
      {saved ? ' Saved' : ' Save'}
    </button>
  );
}
