import { Link } from 'react-router-dom';
import FavoriteButton from './FavoriteButton.jsx';

export default function RecipeCard({ meal }) {
  return (
    <li className="recipe-card">
      <Link to={`/recipes/${meal.idMeal}`} className="recipe-card-link">
        <img src={meal.strMealThumb} alt="" loading="lazy" />
        <span>{meal.strMeal}</span>
      </Link>
      <FavoriteButton meal={meal} />
    </li>
  );
}
