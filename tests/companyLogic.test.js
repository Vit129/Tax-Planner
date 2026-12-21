import { describe, it, expect } from 'vitest';
import { RULES_2569 } from '@vit129/thai-tax-core';
import { getCompanyMonthlySalaries, getCompanyLastSalary } from '../src/logic/companyLogic.js';
import { getCompanyBreakdown } from '../src/logic/companyBreakdown.js';
import { calculateTaxPlan } from '../src/logic/taxLogic.js';

const breakdown = (co) => getCompanyBreakdown(co, RULES_2569);

describe('companyLogic', () => {
  it('[TC-COMPANY-LOGIC-001][BE-UT] calculates 12 months with fixed base salary correctly', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 65000,
    };
    const salaries = getCompanyMonthlySalaries(co);
    expect(salaries).toHaveLength(12);
    expect(salaries.every(s => s === 65000)).toBe(true);
    expect(breakdown(co).salary).toBe(65000 * 12);
  });

  it('[TC-COMPANY-LOGIC-002][BE-UT] handles mid-year start (e.g. April to Dec = 9 months)', () => {
    const co = {
      startMonth: 4,
      endMonth: 12,
      baseSalary: 75000,
    };
    const salaries = getCompanyMonthlySalaries(co);
    expect(salaries[0]).toBe(0);
    expect(salaries[1]).toBe(0);
    expect(salaries[2]).toBe(0);
    expect(salaries[3]).toBe(75000);
    expect(salaries[11]).toBe(75000);
    expect(breakdown(co).salary).toBe(75000 * 9);
  });

  it('[TC-COMPANY-LOGIC-003][BE-UT] handles mid-year salary adjustment with carry-forward', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 65000,
      salaryAdjustments: [
        { month: 4, salary: 70000 },
        { month: 10, salary: 75000 },
      ],
    };
    const salaries = getCompanyMonthlySalaries(co);
    expect(salaries[0]).toBe(65000);
    expect(salaries[2]).toBe(65000);
    expect(salaries[3]).toBe(70000);
    expect(salaries[8]).toBe(70000);
    expect(salaries[9]).toBe(75000);
    expect(salaries[11]).toBe(75000);

    const expectedTotal = 65000 * 3 + 70000 * 6 + 75000 * 3;
    expect(breakdown(co).salary).toBe(expectedTotal);
    expect(getCompanyLastSalary(co)).toBe(75000);
  });

  it('[TC-COMPANY-LOGIC-004][BE-UT] supports single-month salary overrides without affecting subsequent months', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 50000,
      monthlyOverrides: { 5: 25000 },
      otMonthly: { 5: 4000 },
    };
    const salaries = getCompanyMonthlySalaries(co);
    expect(salaries[4]).toBe(25000); // May overridden
    expect(salaries[5]).toBe(50000); // June back to base
    expect(breakdown(co).extra).toBe(4000);
  });

  it('[TC-COMPANY-LOGIC-005][BE-UT] calculates fixed bonus using the last active salary', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 60000,
      salaryAdjustments: [{ month: 6, salary: 80000 }],
      bonusFixedMonths: 2,
    };
    expect(breakdown(co).bonus).toBe(160000);
  });

  it('[TC-COMPANY-LOGIC-006][BE-UT] calculates PVD contribution based on adjusted monthly salaries', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 100000,
      salaryAdjustments: [{ month: 7, salary: 120000 }],
      pvdRateEmp: 5,
    };
    expect(breakdown(co).pvd).toBe(66000);
  });

  it('[TC-COMPANY-LOGIC-007][BE-UT] calculates social security properly capped per month (875/mo, 10,500/yr in 2569)', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 50000,
    };
    expect(calculateTaxPlan([co], {}).ssDeduction).toBe(10500);
  });

  it('[TC-COMPANY-LOGIC-008][BE-UT] estimates employer withholding tax and breakdown accurately', () => {
    const co = {
      startMonth: 1,
      endMonth: 12,
      baseSalary: 80000,
      bonusFixedMonths: 1,
      pvdRateEmp: 5,
    };
    // 1,040,000 - 100,000 - 60,000 - 10,500 - 48,000 = 821,500 net
    const bd = breakdown(co);
    expect(bd.whEst).toBe(79300);
    expect(bd.whReal).toBe(false);
    expect(bd.wh).toBe(79300);
    expect(breakdown({ ...co, withholdingTax: 0 })).toMatchObject({ whReal: true, wh: 0 });
  });

  it('[TC-COMPANY-LOGIC-009][BE-UT] annualizes a mid-year start by the pay periods left in the year', () => {
    // October start: 3 months x 100,000 = 300,000; net 300,000 - 100,000 - 60,000 - 2,625 = 137,375, below 150,000.
    expect(breakdown({ startMonth: 10, endMonth: 12, baseSalary: 100000 }).whEst).toBe(0);
  });
});
