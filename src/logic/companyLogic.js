import { evalNumber } from './evalExpression.js';

/**
 * Returns whether month `m` (1..12) is within the company's active period.
 */
export function isCompanyActiveMonth(company, m) {
  const start = Math.max(1, Math.min(12, Math.round(evalNumber(company?.startMonth)) || 1));
  const end = Math.max(1, Math.min(12, Math.round(evalNumber(company?.endMonth)) || 12));
  return m >= start && m <= end;
}

/**
 * Returns base salary at month `m` (1..12) accounting for carry-forward salaryAdjustments,
 * before any single-month override.
 */
export function getCompanyBaseSalaryAtMonth(company, m) {
  let currentSalary = evalNumber(company?.baseSalary);
  const adjustments = Array.isArray(company?.salaryAdjustments)
    ? [...company.salaryAdjustments].sort((a, b) => a.month - b.month)
    : [];
  for (const adj of adjustments) {
    if (adj.month <= m && adj.salary != null) {
      currentSalary = evalNumber(adj.salary);
    }
  }
  return currentSalary;
}

/**
 * Returns an array of 12 numbers representing salary for each month (index 0 = Jan, 11 = Dec).
 * Respects startMonth, endMonth, carry-forward salaryAdjustments, and single-month overrides (monthlyOverrides).
 */
export function getCompanyMonthlySalaries(company) {
  const start = Math.max(1, Math.min(12, Math.round(evalNumber(company?.startMonth)) || 1));
  const end = Math.max(1, Math.min(12, Math.round(evalNumber(company?.endMonth)) || 12));
  const overrides = company?.monthlyOverrides || {};

  const salaries = new Array(12).fill(0);

  for (let m = 1; m <= 12; m++) {
    if (m >= start && m <= end) {
      const ov = overrides[m] ?? overrides[String(m)];
      if (ov != null && ov !== '') {
        salaries[m - 1] = evalNumber(ov);
      } else {
        salaries[m - 1] = getCompanyBaseSalaryAtMonth(company, m);
      }
    } else {
      salaries[m - 1] = 0;
    }
  }

  return salaries;
}

/**
 * Last active salary earned (the starting salary offered for the next company).
 */
export function getCompanyLastSalary(company) {
  const salaries = getCompanyMonthlySalaries(company);
  for (let m = 12; m >= 1; m--) {
    if (isCompanyActiveMonth(company, m)) {
      return salaries[m - 1];
    }
  }
  return evalNumber(company?.baseSalary);
}
