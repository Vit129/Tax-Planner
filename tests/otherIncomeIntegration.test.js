import { describe, it, expect } from 'vitest';
import { calculateTaxPlan } from '../src/logic/taxLogic.js';
import { toEasyPlan, createEasySimulatorRecalculate } from '../src/easyTaxAdapter.js';

// Core OtherIncomeItem shape: the saved and edited form since the shared engine was adopted.
const income = (category, amount, details = {}) => ({ category, amount, withholdingTax: 0, ...details });
const actual = (expense) => ({ expenseMethod: 'actual', actualExpense: expense, actualExpenseEntered: true });

describe('[BE-IT] other income in tax plan and simulator', () => {
  it('[TC-OTHER-IT-001][BE-IT][Success] applies actual expenses before donation and sums withholding', () => {
    const result = calculateTaxPlan([], {}, 0, 0, 0, [income('40_5', 1000000, { subType: 'building', ...actual(300000), withholdingTax: 50000 })]);
    expect(result).toMatchObject({ totalIncome: 1000000, expenses: 300000, netIncome: 640000, taxPayable: 48500, totalWithholding: 50000, settlementDiff: 1500 });
    expect(result.otherIncomeSummary.form).toBe('90');
  });
  it('[TC-OTHER-IT-002][BE-IT][Success] credits eligible dividends after computing tax', () => {
    const result = calculateTaxPlan([], {}, 0, 0, 0, [income('40_4', 80000, { subType: 'thaiDividend', includeDividendCredit: true, dividendCorpTaxRate: 20, withholdingTax: 8000 })]);
    expect(result.totalIncome).toBe(100000);
    expect(result.otherIncomeSummary.dividendTaxCredit).toBe(20000);
    expect(result.settlementDiff).toBe(28000);
  });
  it('[TC-OTHER-IT-003][BE-IT][Edge] applies higher method 2 at the threshold after exemption', () => {
    const result = calculateTaxPlan([], {}, 0, 0, 0, [income('40_8', 1200000, actual(1100000))]);
    expect(result.taxMethods.selectedMethod).toBe(2);
    expect(result.taxPayable).toBe(6000);
  });
  it('[TC-OTHER-IT-004][BE-IT][Success] keeps income and method 2 in the simulator', () => {
    const rows = [income('40_8', 1200000, actual(1100000))];
    const base = toEasyPlan([], {}, { otherIncome: rows });
    const simulated = createEasySimulatorRecalculate([], {}, 0, rows)({ extraRmf: 10000 });
    expect(simulated.totalIncome).toBe(base.totalIncome);
    expect(simulated.taxPayable).toBe(6000);
  });
});

describe('[BE-IT] separate retirement income bases', () => {
  it('[TC-OTHER-IT-005][BE-IT][Alternative] final-tax income is outside the annual base and the RMF cap base', () => {
    const final = income('40_4', 100000, { subType: 'interest', excludeFromFiling: true, exclusionKind: 'final', withholdingTax: 10000 });
    const plan = calculateTaxPlan([], {}, 0, 0, 0, [final]);
    expect(plan.totalIncome).toBe(0);
    expect(plan.rmfCap).toBe(0); // was 30,000 in the old Tax-Planner engine; shared rule: base = income in the return
    expect(plan.otherIncomeSummary).toMatchObject({ withholding: 0, excludedIncome: 100000 });
  });
  it('[TC-OTHER-IT-006][BE-IT][Edge] does not use non-employment income to increase PVD cap', () => {
    const plan = calculateTaxPlan([], { pvdManual: 50000 }, 0, 0, 0, [income('40_8', 500000, actual(0))]);
    expect(plan.pvdCap).toBe(0);
    expect(plan.pvdUsed).toBe(0);
  });
});
