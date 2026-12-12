import { NavLink, Outlet } from 'react-router-dom';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/recipes', label: 'Recipes' },
  { to: '/favorites', label: 'Favorites' },
  { to: '/add-recipe', label: 'Add a recipe' },
];

export default function AppLayout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <NavLink className="brand" to="/" aria-label="Recipe Finder home">Recipe Finder<span>.</span></NavLink>
        <nav aria-label="Main navigation">
          {links.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {label}
            </NavLink>
          ))}
        </nav>
      </header>
      <main id="main-content" className="main-content"><Outlet /></main>
      <footer className="site-footer">A student project in progress · SFT6311 Front-end Development</footer>
    </div>
  );
}
