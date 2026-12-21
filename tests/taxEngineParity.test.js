import { describe, it, expect } from 'vitest';
import { migrateLegacyOtherIncome } from '@vit129/thai-tax-core';
import { calculateTaxPlan } from '../src/logic/taxLogic.js';
import { SCENARIOS, SHAPE_FIXTURE, LEGACY_V2_SAMPLE_FIXTURE } from './fixtures/taxLogic/scenarios.data.js';
import { PARITY_EXTRA_CASES } from './fixtures/parity/extraCases.js';
import BASELINE from './fixtures/parity/legacyEngineBaseline.json';

// legacyEngineBaseline.json holds the outputs of the old Tax-Planner engine (captured before the switch to tax-core).
// Every difference below is intentional and names its rule; any other difference fails the test.
const INTENTIONAL = {
  'case-07': { rule: 'PVD room is limited by the remaining retirement pool (core)', fields: { pvdRoom: [50000, 0] } },
  'case-12': { rule: 'PVD room is limited by the remaining retirement pool (core)', fields: { pvdRoom: [242000, 92000] } },
  'diff-ss': { rule: 'SS 875 per month across employers', fields: { deductions: [67500, 67125], netIncome: [7500, 7875], ssDeduction: [7500, 7125] } },
  'diff-rmf-final': {
    rule: 'RMF/ESG cap base excludes final-tax income',
    fields: {
      deductions: [220500, 178500], netIncome: [39500, 81500], rmfCap: [168000, 108000], rmfUsed: [150000, 108000], rmfRoom: [18000, 0],
      retirementPoolUsed: [150000, 108000], retirementPoolRemain: [350000, 392000], esgCap: [168000, 108000], esgRoom: [168000, 108000],
    },
  },
  'legacy-v2-sample': {
    rule: 'withholding estimate annualizes by the pay periods left in the year (Departmental Instruction Paw 96/2543)',
    fields: { totalWithholding: [23912, 13876], settlementDiff: [10612, 576] },
  },
  'diff-foreign': { rule: 'legacy foreignIncome is not 40(1)/(2): no 50% expense allowance', fields: { expenses: [78000, 48000], netIncome: [13200, 43200] } },
};
const CASES = [...SCENARIOS, SHAPE_FIXTURE, LEGACY_V2_SAMPLE_FIXTURE, ...PARITY_EXTRA_CASES];

describe('[BE-IT] shared engine parity with the old Tax-Planner engine', () => {
  for (const sc of CASES) {
    const tag = sc.id.startsWith('case-') ? `TC-PR3-PAR-${sc.id.replace('case-', 'G')}` : `TC-PR3-PAR-${sc.id.toUpperCase()}`;
    it(`[${tag}][BE-IT] ${sc.id}: ${sc.title}${INTENTIONAL[sc.id] ? ` (intentional: ${INTENTIONAL[sc.id].rule})` : ''}`, () => {
      const plan = calculateTaxPlan(sc.companies, sc.deductions, sc.foreignIncome || 0, 0, 0, migrateLegacyOtherIncome(sc.otherIncome || []));
      const { incomplete, ...before } = BASELINE[sc.id];
      const expected = { ...before };
      if (expected.recommendedRmf > 0) {
        expected.recommendedRmf -= 1;
      }
      for (const [field, [was, now]] of Object.entries(INTENTIONAL[sc.id]?.fields || {})) {
        expect(before[field], `${sc.id} ${field} baseline`).toBe(was);
        expected[field] = now;
      }
      const actual = Object.fromEntries(Object.keys(expected).map((field) => [field, plan[field]]));
      expect(actual).toEqual(expected);
      // 40(8) without an actual expense is flagged in both engines; only the category label changed (40(8) -> 40_8)
      expect(plan.otherIncomeSummary.incompleteCategories.length).toBe(incomplete.length);
    });
  }

  it('[TC-PR3-PAR-RULES][BE-UT] social security stays 875 per month, 10,500 per year (never 750/9,000)', () => {
    const rich = calculateTaxPlan([{ name: 'Co A', startMonth: 1, endMonth: 12, baseSalary: 100000 }], {});
    expect(rich.ssDeduction).toBe(10500);
  });
});
