import { useEffect, useState, type Dispatch, type SetStateAction } from "react";
import { STORAGE_PREFIX } from "@/engine/persistence";

/**
 * `useState` that's saved in this browser under `key` and read back on the
 * next visit: for preferences and Learn's own state, which aren't part of
 * the world. It reads localStorage while rendering, so it only works in a
 * component that renders in the browser.
 */
export function usePersistentState<T>(key: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => read(key, initial));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
    } catch {
      // Storage is full or turned off: it still works, it just won't be there next time.
    }
  }, [key, value]);

  return [value, setValue];
}

/** What's saved under `key`, or `fallback` (worked out only if it's needed, when it's a function). */
function read<T>(key: string, fallback: T | (() => T)): T {
  const initial = () => (typeof fallback === "function" ? (fallback as () => T)() : fallback);
  try {
    const saved = localStorage.getItem(STORAGE_PREFIX + key);
    return saved === null ? initial() : (JSON.parse(saved) as T);
  } catch {
    return initial();
  }
}
