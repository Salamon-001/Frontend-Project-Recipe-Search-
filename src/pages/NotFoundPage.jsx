import { Link } from 'react-router-dom';
import Page from '../components/Page.jsx';
export default function NotFoundPage() {
  return <Page eyebrow="404 · Page not found" title="We couldn't find that page." description="Check the address or return to the home page."><Link className="text-link" to="/">Go to Home</Link></Page>;
}
