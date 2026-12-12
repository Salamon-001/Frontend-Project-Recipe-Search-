import { NavLink } from 'react-router-dom';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/recipes', label: 'Recipes' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/add-recipe', label: 'Add a recipe' },
];

export default function MainNavigation() {
  return (
    <nav aria-label="Main navigation">
      {LINKS.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
