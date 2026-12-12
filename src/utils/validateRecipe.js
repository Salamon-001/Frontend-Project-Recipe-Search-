export function validateRecipe(recipe) {
  const errors = {};
  const name = recipe.name?.trim() ?? '';
  const category = recipe.category?.trim() ?? '';
  const instructions = recipe.instructions?.trim() ?? '';
  const ingredients = Array.isArray(recipe.ingredients)
    ? recipe.ingredients.filter((ingredient) => String(ingredient).trim())
    : String(recipe.ingredients ?? '').split('\n').filter((ingredient) => ingredient.trim());

  if (!name) errors.name = 'Enter a recipe name.';
  else if (name.length < 3) errors.name = 'The name must be at least 3 characters.';

  if (!category) errors.category = 'Choose a category.';
  if (ingredients.length < 2) errors.ingredients = 'Enter at least 2 ingredients, one per line.';

  if (!instructions) errors.instructions = 'Enter the recipe instructions.';
  else if (instructions.length < 20) errors.instructions = 'Instructions must be at least 20 characters.';

  const imageUrl = recipe.imageUrl?.trim() ?? '';
  if (imageUrl) {
    try {
      const parsedUrl = new URL(imageUrl);
      if (!['http:', 'https:'].includes(parsedUrl.protocol) || !parsedUrl.hostname) {
        errors.imageUrl = 'Enter a valid http or https URL.';
      }
    } catch {
      errors.imageUrl = 'Enter a valid http or https URL.';
    }
  }

  return errors;
}
