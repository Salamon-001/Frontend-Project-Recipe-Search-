export function sortMeals(meals, direction) {
  return [...meals].sort((a, b) => {
    const comparison = a.strMeal.localeCompare(b.strMeal, undefined, { sensitivity: 'base' });
    return direction === 'desc' ? -comparison : comparison;
  });
}
