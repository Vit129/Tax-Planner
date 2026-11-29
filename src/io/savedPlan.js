import { getStorageItem, setStorageItem } from './storage.js';

// Keeps a raw copy of a saved plan that could not be restored, so the next save does not overwrite it.
export function backupSavedPlan(key, raw, reason) {
  console.warn(`Saved plan could not be restored (${reason}); raw copy kept under ${key}_BACKUP`);
  setStorageItem(`${key}_BACKUP`, raw);
}

// Reads and parses the saved plan blob once.
export function loadSavedPlan(key) {
  const raw = getStorageItem(key);
  if (!raw) return { raw: null, data: null };
  try {
    const data = JSON.parse(raw);
    return { raw, data: data && typeof data === 'object' ? data : null };
  } catch (error) {
    backupSavedPlan(key, raw, error.message);
    return { raw, data: null };
  }
}

// Runs one restore step; a throwing step falls back and keeps a raw backup instead of losing data silently.
export function restoreField(key, saved, step, fallback) {
  if (!saved.data) return fallback();
  try {
    return step(saved.data);
  } catch (error) {
    backupSavedPlan(key, saved.raw, error.message);
    return fallback();
  }
}
