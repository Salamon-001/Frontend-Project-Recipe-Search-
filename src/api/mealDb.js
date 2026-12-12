const API_BASE = 'https://www.themealdb.com/api/json/v1/1';

async function getMeals(path, signal) {
  const response = await fetch(`${API_BASE}${path}`, { signal });
  if (!response.ok) throw new Error(`The recipe service returned ${response.status}. Please try again.`);
  const data = await response.json();
  return data.meals ?? [];
}

export async function getCategories(signal) {
  const response = await fetch(`${API_BASE}/categories.php`, { signal });
  if (!response.ok) throw new Error(`The category service returned ${response.status}. Please try again.`);
  const data = await response.json();
  return data.categories ?? [];
}

export function searchMeals(name, signal) {
  return getMeals(`/search.php?s=${encodeURIComponent(name)}`, signal);
}

export function getMealsByCategory(category, signal) {
  return getMeals(`/filter.php?c=${encodeURIComponent(category)}`, signal);
}

export function getMealById(id, signal) {
  return getMeals(`/lookup.php?i=${encodeURIComponent(id)}`, signal);
}
