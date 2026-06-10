// localStorage カスタムフック
import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    // SSR ガード
    if (typeof window === 'undefined') return initial;

    try {
      const stored = localStorage.getItem(key);
      if (!stored) return initial;

      return JSON.parse(stored) as T;
    } catch (e) {
      console.error(e);
      return initial;
    }
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}
