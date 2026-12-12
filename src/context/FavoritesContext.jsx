import { createContext, useCallback, useContext, useMemo } from 'react';
import useLocalStorage from '../hooks/useLocalStorage.js';

const FavoritesContext = createContext(null);
const STORAGE_KEY = 'recipe-finder-favorites';

function validateFavorites(value) {
  if (!Array.isArray(value)) return [];
  return value.filter((meal) => meal && typeof meal === 'object' && meal.idMeal && meal.strMeal);
}

export function FavoritesProvider({ children }) {
  const [storedFavorites, setStoredFavorites] = useLocalStorage(STORAGE_KEY, []);
  const favorites = useMemo(() => validateFavorites(storedFavorites), [storedFavorites]);

  const addFavorite = useCallback((meal) => {
    if (!meal?.idMeal || !meal?.strMeal) return;
    setStoredFavorites((current) => {
      const validFavorites = validateFavorites(current);
      return validFavorites.some((favorite) => favorite.idMeal === meal.idMeal)
        ? validFavorites
        : [...validFavorites, meal];
    });
  }, [setStoredFavorites]);

  const removeFavorite = useCallback((mealId) => {
    setStoredFavorites((current) => validateFavorites(current).filter((meal) => meal.idMeal !== mealId));
  }, [setStoredFavorites]);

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
