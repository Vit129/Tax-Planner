import { describe, it, expect } from 'vitest';
import { toCoreInputs } from '../src/logic/coreInputs.js';
import { toEasyDeductions } from '../src/easyTaxAdapter.js';

describe('[BE-UT] Tax-Planner deductions to tax-core inputs', () => {
  it('[TC-PR3-UT-001][BE-UT][Success] the shared grid keys feed the engine', () => {
    const core = toCoreInputs([], { children2: 2, disabledCare: 1, donationEdu: 5000, pvdManual: 12000, antenatalCare: 20000, spouseLifeInsurance: 8000, donationParty: 3000, gpf: 30000 });
    expect(core).toMatchObject({ children2: 2, disabledCare: 1, donationEdu: 5000, pvdManual: 12000, antenatalCare: 20000, spouseLifeInsurance: 8000, donationParty: 3000, nsf: 30000 });
  });
  it('[TC-PR3-UT-002][BE-UT][Edge] plans saved with the old key names still count, and the grid key wins when both exist', () => {
    const legacy = { children2018PlusCount: 1, disabledCareCount: 1, donationEducation: 7000 };
    expect(toCoreInputs([], legacy)).toMatchObject({ children2: 1, disabledCare: 1, donationEdu: 7000 });
    expect(toCoreInputs([], { ...legacy, children2: 3, donationEdu: 0 })).toMatchObject({ children2: 3, donationEdu: 0 });
    expect(toEasyDeductions(legacy)).toMatchObject({ children2: 1, disabledCare: 1, donationEdu: 7000 });
  });
  it('[TC-PR3-UT-003][BE-UT][Edge] junk values become 0 instead of reaching the engine', () => {
    const core = toCoreInputs([], { rmf: 'abc', lifeInsurance: null, mortgageInterest: undefined });
    expect(core).toMatchObject({ rmf: 0, lifeInsurance: 0, mortgageInterest: 0 });
  });
  it('[TC-PR3-UT-004][BE-UT][Edge] non-array other income is treated as none', () => {
    expect(toCoreInputs([], {}, 0, 'oops').otherIncomes).toEqual([]);
  });
});
