import { useEffect, useState } from 'react';

function resolveInitialValue(initialValue) {
  return typeof initialValue === 'function' ? initialValue() : initialValue;
}

function readStoredValue(key, initialValue) {
  try {
    const storedValue = window.localStorage.getItem(key);
    return storedValue === null ? resolveInitialValue(initialValue) : JSON.parse(storedValue);
  } catch {
    return resolveInitialValue(initialValue);
  }
}

export default function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => readStoredValue(key, initialValue));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Keep the value available in memory if browser storage is unavailable.
    }
  }, [key, value]);

  return [value, setValue];
}
