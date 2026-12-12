import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const FavoritesContext = createContext(null);
const STORAGE_KEY = 'recipe-finder-favorites';

function readFavorites() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];

    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((meal) => meal && typeof meal === 'object' && meal.idMeal && meal.strMeal);
  } catch {
    return [];
  }
}

function writeFavorites(favorites) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  } catch {
    // Favorites continue to work in memory when browser storage is unavailable.
  }
}

export function FavoritesProvider({ children }) {
  const [favorites, setFavorites] = useState(readFavorites);

  useEffect(() => {
    writeFavorites(favorites);
  }, [favorites]);

  const addFavorite = useCallback((meal) => {
    if (!meal?.idMeal || !meal?.strMeal) return;
    setFavorites((current) => (
      current.some((favorite) => favorite.idMeal === meal.idMeal)
        ? current
        : [...current, meal]
    ));
  }, []);

  const removeFavorite = useCallback((mealId) => {
    setFavorites((current) => current.filter((meal) => meal.idMeal !== mealId));
  }, []);

  const isFavorite = useCallback(
    (mealId) => favorites.some((meal) => meal.idMeal === mealId),
    [favorites],
  );

  const value = useMemo(
    () => ({ favorites, addFavorite, removeFavorite, isFavorite }),
    [favorites, addFavorite, removeFavorite, isFavorite],
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within a FavoritesProvider');
  return context;
}
