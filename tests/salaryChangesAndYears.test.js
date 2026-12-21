import { describe, expect, it } from 'vitest';
import {
  getBackPays,
  getCompanyAnnuals,
  getCompanyIncome,
  getMonthlyPvd,
  setBackPay,
  setPvdRateFrom,
} from '@vit129/thai-tax-core';
import { applyBonus } from '@vit129/tax-ui';
import { fromCoreCompany, planChangeRows, toCoreCompany } from '../src/easyTaxAdapter.js';
import { calculateTaxPlan, getTaxYearMetadata } from '../src/logic/taxLogic.js';
import { getOpenTaxYears, viewYear, writeYear } from '../src/logic/planYears.js';

const company = {
  name: 'Demo Co', baseSalary: 50000, startMonth: 1, endMonth: 12, pvdRateEmp: 3, pvdRateCo: 3,
  bonusFixedMonths: 0, bonusVariable: 0, withholdingTax: '', salaryAdjustments: [], monthlyOverrides: {}, otMonthly: {},
};
// Raised to 56,000, effective January and paid in March; PVD goes from 3% to 5% in July.
const edited = () => {
  const raised = planChangeRows(toCoreCompany(company), [{ month: 3, salary: 56000 }]).company;
  return setPvdRateFrom(setBackPay(raised, 3, { fromMonth: 1, amount: null, pvd: true }), 7, 5, 5);
};

describe('[BE-IT] back pay and mid-year changes match the shared engine', () => {
  it('[TC-CHANGES-IT-001][BE-IT][Success] a saved and reloaded company keeps them', () => {
    const saved = JSON.parse(JSON.stringify(fromCoreCompany(edited(), company)));
    const core = toCoreCompany(saved);
    expect(getBackPays(core)).toMatchObject([{ payMonth: 3, fromMonth: 1, amount: 12000 }]);
    expect(getMonthlyPvd(core, 'emp')).toEqual(getMonthlyPvd(edited(), 'emp'));
    expect(core.compIncome).toBe(getCompanyIncome(edited()));
  });

  it('[TC-CHANGES-IT-002][BE-IT][Success] income, PVD and the company card add up to the same totals', () => {
    const plan = calculateTaxPlan([fromCoreCompany(edited(), company)], {});
    // 2 x 50,000 + 10 x 56,000 + 12,000 back pay
    expect(plan.totalIncome).toBe(672000);
    // 3% of 100,000 + 224,000 + 12,000, then 5% of 336,000
    expect(plan.pvdUsed).toBe(26880);
    expect(plan.companyBreakdowns[0]).toMatchObject({ income: 672000, pvd: 26880 });
    expect(plan.companyBreakdowns[0].salary).toBe(getCompanyAnnuals(edited()).salary);
  });

  it('[TC-CHANGES-IT-003][BE-IT][Edge] removing the back pay is saved as removed', () => {
    const saved = fromCoreCompany(edited(), company);
    const again = fromCoreCompany(setBackPay(toCoreCompany(saved), 3, null), saved);
    expect(calculateTaxPlan([again], {}).totalIncome).toBe(660000);
  });

  it('[TC-CHANGES-IT-004][BE-IT][Success] a raise followed by a pay cut survives the round trip', () => {
    const core = planChangeRows(toCoreCompany(company), [{ month: 3, salary: 56000 }, { month: 9, salary: 48000 }]).company;
    const back = toCoreCompany(fromCoreCompany(applyBonus(core, 10000), company));
    expect(back.months).toEqual(core.months);
    expect(getCompanyAnnuals(back).bonus).toBe(10000);
  });
});

const BLANK = { companies: [{ ...company, name: '', baseSalary: '' }], deductions: { rmf: '' }, foreignIncome: 0, otherIncome: [] };
const plan2026 = () => ({
  companies: [fromCoreCompany(edited(), { ...company, withholdingTax: 9000 }), { ...company, name: 'Left', endMonth: 5 }],
  deductions: { hasSpouse: true, parentsCount: 1, rmf: 30000, lifeInsurance: 20000 },
  foreignIncome: 1000,
  otherIncome: [{ category: '40_2', amount: 5000 }],
  isSampleMode: false,
  dataYear: 2026,
  yearArchive: {},
});

describe('[BE-UT] each tax year keeps its own data', () => {
  it('[TC-YEARS-UT-001][BE-UT][Success] both years are open from January to June only', () => {
    expect(getOpenTaxYears(new Date(2026, 11, 21))).toEqual([2026]);
    expect(getOpenTaxYears(new Date(2027, 0, 5))).toEqual([2026, 2027]);
    expect(getOpenTaxYears(new Date(2027, 6, 1))).toEqual([2027]);
  });

  it('[TC-YEARS-UT-002][BE-UT][Success] a new year starts from December, without last year amounts', () => {
    const next = viewYear(plan2026(), 2027, BLANK);
    expect(next.companies).toHaveLength(1); // the employer left in May does not carry over
    expect(next.companies[0]).toMatchObject({ baseSalary: 56000, pvdRateEmp: 5, backPay: {}, pvdRateByMonth: {}, withholdingTax: '' });
    expect(next.deductions).toEqual({ rmf: '', hasSpouse: true, parentsCount: 1 });
    expect(next).toMatchObject({ foreignIncome: 0, otherIncome: [] });
    expect(calculateTaxPlan(next.companies, next.deductions).totalIncome).toBe(672000);
  });

  it('[TC-YEARS-UT-003][BE-UT][Success] editing the new year leaves the old one as it was, and the reverse', () => {
    const before = plan2026();
    const edited2027 = writeYear(before, 2027, BLANK, (y) => ({ deductions: { ...y.deductions, rmf: 7000 } }));
    expect(edited2027.dataYear).toBe(2027);
    expect(viewYear(edited2027, 2026, BLANK)).toEqual(viewYear(before, 2026, BLANK));
    const both = writeYear(edited2027, 2026, BLANK, () => ({ foreignIncome: 0 }));
    expect(viewYear(both, 2026, BLANK)).toMatchObject({ foreignIncome: 0, deductions: { rmf: 30000 } });
    expect(viewYear(both, 2027, BLANK).deductions.rmf).toBe(7000);
  });

  it('[TC-YEARS-UT-004][BE-UT][Edge] an earlier year that was never saved is blank, not a copy', () => {
    expect(viewYear({ ...plan2026(), dataYear: 2027 }, 2026, BLANK)).toEqual({ ...BLANK, isSampleMode: false });
  });

  it('[TC-YEARS-UT-005][BE-UT][Edge] the header warns when the year has no rules of its own', () => {
    const now = new Date(2027, 1, 1);
    expect(getTaxYearMetadata(now)).toMatchObject({ ce: 2026, monthsLeft: 0, rulesSupported: true });
    expect(getTaxYearMetadata(now, 2027)).toMatchObject({ ce: 2027, be: 2570, monthsLeft: 11, rulesSupported: false });
  });
});
