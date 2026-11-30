import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadSavedPlan, restoreField, restoreOtherIncome } from '../src/io/savedPlan.js';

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
    const entries = restoreOtherIncome(KEY, loadSavedPlan(KEY));
    expect(entries).toHaveLength(1);
    expect(store.has(`${KEY}_BACKUP`)).toBe(false);
  });

  it('[TC-SAVED-IT-004][BE-IT][Success] no saved blob uses the fallback without a backup', () => {
    const saved = loadSavedPlan(KEY);
    expect(restoreField(KEY, saved, () => 'x', () => 'fallback')).toBe('fallback');
    expect(store.size).toBe(0);
  });
});

describe('[BE-IT] other income load path: legacy shape converts once, core shape is kept', () => {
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
  const legacy = [
    { type: '4', electionGroup: 'thai_dividend', gross: 80000, withholding: 8000, treatment: 'included', dividendCorpTaxRate: 0.2 },
    { type: '5', subType: 'building', gross: 120000, withholding: 0, treatment: 'included', expenses: 20000 },
    { type: '9', gross: 5, withholding: 0, treatment: 'included' },
  ];

  it('[TC-PR3-IT-001][BE-IT][Success] a legacy otherIncome array becomes core-shaped entries', () => {
    store.set(KEY, JSON.stringify({ otherIncome: legacy }));
    const entries = restoreOtherIncome(KEY, loadSavedPlan(KEY));
    expect(entries).toHaveLength(2); // the unknown type 9 row cannot be represented
    expect(entries[0]).toMatchObject({ category: '40_4', subType: 'thaiDividend', amount: 80000, withholdingTax: 8000, includeDividendCredit: true, dividendCorpTaxRate: 20 });
    expect(entries[1]).toMatchObject({ category: '40_5', subType: 'building', amount: 120000, expenseMethod: 'actual', actualExpense: 20000, actualExpenseEntered: true });
  });

  it('[TC-PR3-IT-002][BE-IT][Success] the raw legacy blob is kept under a backup key', () => {
    store.set(KEY, JSON.stringify({ otherIncome: legacy }));
    restoreOtherIncome(KEY, loadSavedPlan(KEY));
    expect(JSON.parse(store.get(`${KEY}_LEGACY_OTHER_INCOME`))).toEqual(legacy);
  });

  it('[TC-PR3-IT-003][BE-IT][Edge] an existing backup is never overwritten by a later load', () => {
    store.set(`${KEY}_LEGACY_OTHER_INCOME`, '["first"]');
    store.set(KEY, JSON.stringify({ otherIncome: legacy }));
    restoreOtherIncome(KEY, loadSavedPlan(KEY));
    expect(store.get(`${KEY}_LEGACY_OTHER_INCOME`)).toBe('["first"]');
  });

  it('[TC-PR3-IT-004][BE-IT][Success] a saved otherIncomes array (core shape) is used as is, with no legacy backup', () => {
    const core = [{ category: '40_5', amount: 1000, withholdingTax: 0, subType: 'building', expenseMethod: 'standard' }];
    store.set(KEY, JSON.stringify({ otherIncomes: core, otherIncome: legacy }));
    expect(restoreOtherIncome(KEY, loadSavedPlan(KEY))).toEqual(core);
    expect(store.has(`${KEY}_LEGACY_OTHER_INCOME`)).toBe(false);
  });

  it('[TC-PR3-IT-005][BE-IT][Edge] no saved plan, or no other income, gives an empty list and no backup', () => {
    expect(restoreOtherIncome(KEY, loadSavedPlan(KEY))).toEqual([]);
    store.set(KEY, JSON.stringify({ otherIncome: [] }));
    expect(restoreOtherIncome(KEY, loadSavedPlan(KEY))).toEqual([]);
    expect(store.has(`${KEY}_LEGACY_OTHER_INCOME`)).toBe(false);
  });

  it('[TC-PR3-IT-006][BE-IT][Edge] a legacy treatment the user must confirm is flagged for review, not guessed', () => {
    store.set(KEY, JSON.stringify({ otherIncome: [{ type: '5', gross: 1000, withholding: 0, treatment: 'excluded', exclusionKind: 'final' }] }));
    expect(restoreOtherIncome(KEY, loadSavedPlan(KEY))[0].needsTreatmentReview).toBe(true);
  });
});
