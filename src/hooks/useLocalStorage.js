import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for resilient localStorage state persistence with corrupted-data recovery.
 *
 * @template T
 * @param {string} key - The localStorage key.
 * @param {T} defaultValue - Fallback value if key is missing or corrupted.
 * @param {(value: unknown) => boolean} [validator] - Optional runtime validator for parsed JSON.
 * @returns {{
 *   value: T,
 *   setValue: import('react').Dispatch<import('react').SetStateAction<T>>,
 *   storageError: string | null,
 *   dismissStorageError: () => void
 * }} State value, setter, and storage recovery error controls.
 */
export function useLocalStorage(key, defaultValue, validator) {
  const [storageError, setStorageError] = useState(null);

  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return defaultValue;

      const parsed = JSON.parse(raw);
      if (validator && !validator(parsed)) {
        setStorageError(
          `Saved data for "${key}" was invalid and has been reset to defaults.`
        );
        return defaultValue;
      }
      return parsed;
    } catch {
      setStorageError(
        'Saved browser data was corrupted and could not be read. Resetting to safe defaults.'
      );
      return defaultValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      setStorageError(
        'Unable to save changes to browser storage (storage may be full or disabled).'
      );
    }
  }, [key, value]);

  const dismissStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  return { value, setValue, storageError, dismissStorageError };
}
