/**
 * IndexedDB service for persisting submitted applications.
 *
 * Uses a simple promise-based wrapper around the IndexedDB API.
 * All operations are wrapped in try/catch so they degrade gracefully
 * in SSR or when IndexedDB is unavailable (same pattern as storage.ts).
 */

import type { ApplicationFormData } from '@/types/form';

const DB_NAME = 'social-support-db';
const DB_VERSION = 1;
const STORE_NAME = 'applications';

/** Shape of a saved application record */
export interface SavedApplication {
  id: number;
  data: ApplicationFormData;
  submittedAt: string; // ISO 8601
}

/**
 * Open (or create) the IndexedDB database.
 * Returns null when running server-side or if IndexedDB is unavailable.
 */
function openDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      resolve(null);
      return;
    }

    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, {
            keyPath: 'id',
            autoIncrement: true,
          });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => {
        console.error('IndexedDB open error:', request.error);
        resolve(null);
      };
    } catch {
      resolve(null);
    }
  });
}

/**
 * Save a submitted application to IndexedDB.
 * Returns the auto-generated ID, or null on failure.
 */
export async function saveApplication(
  data: ApplicationFormData
): Promise<number | null> {
  try {
    const db = await openDB();
    if (!db) return null;

    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const record: Omit<SavedApplication, 'id'> = {
        data,
        submittedAt: new Date().toISOString(),
      };
      const request = store.add(record);

      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => {
        console.error('IndexedDB save error:', request.error);
        resolve(null);
      };
    });
  } catch {
    return null;
  }
}

/**
 * Retrieve all saved applications, newest first.
 */
export async function getAllApplications(): Promise<SavedApplication[]> {
  try {
    const db = await openDB();
    if (!db) return [];

    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const results = (request.result as SavedApplication[]) || [];
        // Newest first
        results.sort(
          (a, b) =>
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime()
        );
        resolve(results);
      };
      request.onerror = () => {
        console.error('IndexedDB getAll error:', request.error);
        resolve([]);
      };
    });
  } catch {
    return [];
  }
}

/**
 * Delete a single application by ID.
 * Returns true on success, false on failure.
 */
export async function deleteApplication(id: number): Promise<boolean> {
  try {
    const db = await openDB();
    if (!db) return false;

    return new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = () => {
        console.error('IndexedDB delete error:', request.error);
        resolve(false);
      };
    });
  } catch {
    return false;
  }
}
