import { migrateLegacyOtherIncome } from '@vit129/thai-tax-core';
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

// Entries saved in the old Tax-Planner shape are converted once to the shared core shape. Rows the converter cannot
// represent are dropped, so the raw legacy blob is kept under `${key}_LEGACY_OTHER_INCOME` (never overwritten).
export function restoreOtherIncome(key, saved) {
  return restoreField(
    key,
    saved,
    (data) => {
      if (Array.isArray(data.otherIncomes)) return data.otherIncomes.filter((item) => item && typeof item === 'object');
      if (!Array.isArray(data.otherIncome) || data.otherIncome.length === 0) return [];
      const backupKey = `${key}_LEGACY_OTHER_INCOME`;
      if (getStorageItem(backupKey) === null) setStorageItem(backupKey, JSON.stringify(data.otherIncome));
      return migrateLegacyOtherIncome(data.otherIncome);
    },
    () => []
  );
}
