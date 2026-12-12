import { Outlet } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter.jsx';
import SiteHeader from '../components/SiteHeader.jsx';

export default function AppLayout() {
  return (
    <div className="app-shell">
      <SiteHeader />
      <main id="main-content" className="main-content"><Outlet /></main>
      <SiteFooter />
    </div>
  );
}
