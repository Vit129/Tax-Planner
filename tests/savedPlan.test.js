import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSavedPlan, restoreField } from '../src/io/savedPlan.js';
import { migrateOtherIncome } from '../src/logic/migrateOtherIncome.js';

const KEY = 'PLAN';

describe('[BE-IT] saved plan restore keeps data it cannot read', () => {
  let store;
  beforeEach(() => {
    store = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    });
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('[TC-SAVED-IT-001][BE-IT][Edge] an unparsable blob is backed up and warned about', () => {
    store.set(KEY, '{broken');
    expect(loadSavedPlan(KEY).data).toBeNull();
    expect(store.get(`${KEY}_BACKUP`)).toBe('{broken');
    expect(console.warn).toHaveBeenCalled();
  });

  it('[TC-SAVED-IT-002][BE-IT][Edge] a step that throws falls back and backs up the raw blob', () => {
    store.set(KEY, JSON.stringify({ companies: [1] }));
    const saved = loadSavedPlan(KEY);
    const value = restoreField(KEY, saved, () => { throw new TypeError('bad entry'); }, () => 'fallback');
    expect(value).toBe('fallback');
    expect(store.get(`${KEY}_BACKUP`)).toBe(store.get(KEY));
  });

  it('[TC-SAVED-IT-003][BE-IT][Success] a saved blob with a null other-income entry still restores the valid entries', () => {
    store.set(KEY, JSON.stringify({ otherIncome: [null, { type: '5', gross: 100, withholding: 0, treatment: 'included' }] }));
    const saved = loadSavedPlan(KEY);
    const entries = restoreField(KEY, saved, (data) => migrateOtherIncome(data.otherIncome), () => []);
    expect(entries).toHaveLength(1);
    expect(store.has(`${KEY}_BACKUP`)).toBe(false);
  });

  it('[TC-SAVED-IT-004][BE-IT][Success] no saved blob uses the fallback without a backup', () => {
    const saved = loadSavedPlan(KEY);
    expect(restoreField(KEY, saved, () => 'x', () => 'fallback')).toBe('fallback');
    expect(store.size).toBe(0);
  });
});
