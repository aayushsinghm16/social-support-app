/**
 * localStorage helper service with type-safe get/set/remove.
 *
 * All operations are wrapped in try/catch so they degrade gracefully
 * in SSR, private-browsing, or quota-exceeded scenarios.
 */

/**
 * Retrieve a value from localStorage, deserialised from JSON.
 * Returns `null` when the key doesn't exist or parsing fails.
 */
export function getStorageItem<T>(key: string): T | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Persist a value to localStorage as JSON.
 * Returns `true` on success, `false` on failure (e.g. quota exceeded).
 */
export function setStorageItem<T>(key: string, value: T): boolean {
  try {
    if (typeof window === 'undefined') return false;
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Remove a single key from localStorage.
 */
export function removeStorageItem(key: string): void {
  try {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  } catch {
    // Silently ignore — nothing to clean up
  }
}

/**
 * Clear all app-related keys from localStorage.
 * Accepts an array of keys to remove rather than wiping the entire store,
 * so other apps sharing the same origin are unaffected.
 */
export function clearStorageItems(keys: string[]): void {
  keys.forEach(removeStorageItem);
}
