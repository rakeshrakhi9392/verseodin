import type { Action } from "@/lib/types";

const STORAGE_KEY = "actionCentre.v1";

interface MergeResult {
  actions: Action[];
  storageError: boolean;
}

/**
 * On page load: derive fresh Actions, merge with persisted statuses,
 * write the merged result back, and return it.
 *
 * Merge rules:
 * - If no persisted data → write derived as-is, return it.
 * - If persisted data exists → for each derived Action, take the persisted
 *   status if that id exists in storage; new Actions default to 'active'.
 *   Persisted Actions whose id is no longer in derived are silently dropped
 *   (the underlying events disappeared).
 * - Any storage exception (quota, private browsing) → fall back to in-memory
 *   derived state and set storageError: true. Do NOT crash.
 */
export function mergeWithStorage(derived: Action[]): MergeResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(derived));
      return { actions: derived, storageError: false };
    }

    const persisted: Action[] = JSON.parse(raw);
    const persistedStatus = new Map<string, Action["status"]>(
      persisted.map((a) => [a.id, a.status]),
    );

    const merged = derived.map((a) => ({
      ...a,
      status: persistedStatus.get(a.id) ?? "active",
    }));

    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    return { actions: merged, storageError: false };
  } catch {
    return { actions: derived, storageError: true };
  }
}

/**
 * Persist the current actions array after Accept/Dismiss.
 * Returns true on success, false on storage error.
 */
export function saveActions(actions: Action[]): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(actions));
    return true;
  } catch {
    return false;
  }
}
