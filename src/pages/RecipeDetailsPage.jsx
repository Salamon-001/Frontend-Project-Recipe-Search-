import { useParams } from 'react-router-dom';
import Page from '../components/Page.jsx';
export default function RecipeDetailsPage() {
  const { id } = useParams();
  return <Page title="Recipe details" description={`Recipe ID: ${id}. Recipe information will be added in a later stage.`} />;
}
