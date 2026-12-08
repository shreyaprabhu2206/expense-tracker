import { useEffect, useState } from "react";

/**
 * Reads JSON from localStorage once on mount and debounces subsequent writes.
 * The initializer is evaluated lazily so the stored value is available on first render.
 */
export default function useLocalStorage(key, initialValue, delay = 400) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored === null ? initialValue : JSON.parse(stored);
    } catch (error) {
      console.error(`Unable to read "${key}" from localStorage:`, error);
      return initialValue;
    }
  });

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (error) {
        console.error(`Unable to save "${key}" to localStorage:`, error);
      }
    }, delay);

    return () => window.clearTimeout(timeoutId);
  }, [key, value, delay]);

  return [value, setValue];
}
