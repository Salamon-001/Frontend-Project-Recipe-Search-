import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext.jsx';
import MainNavigation from './MainNavigation.jsx';

export default function SiteHeader() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Recipe Finder home">Recipe Finder<span>.</span></Link>
      <MainNavigation />
      <button
        className="theme-toggle"
        type="button"
        aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
        onClick={toggleTheme}
      >
        {theme === 'light' ? 'Dark theme' : 'Light theme'}
      </button>
    </header>
  );
}
