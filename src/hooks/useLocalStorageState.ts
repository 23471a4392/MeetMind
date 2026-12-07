import { useCallback, useEffect, useState } from 'react';

/**
 * Persists state in localStorage with safe JSON parsing and cross-tab sync.
 */
export function useLocalStorageState<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((prev: T) => T)) => void] {
  const readValue = useCallback((): T => {
    if (typeof window === 'undefined') return initialValue;
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  }, [key, initialValue]);

  const [state, setState] = useState<T>(readValue);

  const setPersistedState = useCallback(
    (value: T | ((prev: T) => T)) => {
      setState((prev) => {
        const next = value instanceof Function ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Ignore quota or private-browsing storage errors
        }
        return next;
      });
    },
    [key]
  );

  useEffect(() => {
    const onStorage = (ev: StorageEvent) => {
      if (ev.key === key) {
        setState(readValue());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, readValue]);

  return [state, setPersistedState];
}
