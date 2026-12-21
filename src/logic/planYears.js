import { expandMonths, getPvdRates } from '@vit129/thai-tax-core';
import { toCoreCompany } from './coreInputs.js';

// Plans saved before the year switch have no dataYear; they were all made for 2026.
export const DEFAULT_DATA_YEAR = 2026;

// The only deductions that carry over: everything else is bought or paid within one tax year.
const FAMILY_KEYS = ['hasSpouse', 'childrenCount', 'children2', 'children2018PlusCount', 'parentsCount', 'disabledCare', 'disabledCareCount'];

const pickYear = ({ companies, deductions, foreignIncome, otherIncome, isSampleMode }) => ({
  companies, deductions, foreignIncome, otherIncome, isSampleMode,
});

/** During January-June last year is still being filed, so both years are open. */
export function getOpenTaxYears(now = new Date()) {
  const year = now.getFullYear();
  return now.getMonth() < 6 ? [year - 1, year] : [year];
}

// December's salary, extra income and PVD % carry on from January; what belonged to the old year is cleared.
function rolloverCompany(company) {
  const core = toCoreCompany(company);
  const dec = expandMonths(core)[11];
  if (dec.salary <= 0) return null;
  const rates = getPvdRates(core, 12);
  const extra = Math.max(0, dec.totalIncome - dec.salary);
  return {
    ...company,
    baseSalary: dec.salary,
    startMonth: 1,
    endMonth: 12,
    salaryAdjustments: [],
    monthlyOverrides: {},
    otMonthly: extra > 0 ? Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i + 1, extra])) : {},
    backPay: {},
    pvdRateEmp: rates.emp,
    pvdRateCo: rates.co,
    pvdRateByMonth: {},
    withholdingTax: '',
  };
}

/**
 * The plan of one tax year. A later year starts from the saved one; an earlier year that was never
 * saved is blank. Reading a year never changes the saved plan.
 */
export function viewYear(plan, year, blank) {
  if (year === plan.dataYear) return pickYear(plan);
  if (year < plan.dataYear) return plan.yearArchive?.[year] ?? { ...blank, isSampleMode: false };
  const companies = plan.companies.map(rolloverCompany).filter(Boolean);
  const kept = Object.fromEntries(FAMILY_KEYS.filter((k) => plan.deductions[k] != null).map((k) => [k, plan.deductions[k]]));
  return {
    companies: companies.length > 0 ? companies : blank.companies,
    deductions: { ...blank.deductions, ...kept },
    foreignIncome: 0,
    otherIncome: [],
    isSampleMode: plan.isSampleMode,
  };
}

/** Applies an edit to one tax year only. The first edit of a later year archives the year before it. */
export function writeYear(plan, year, blank, updater) {
  const view = viewYear(plan, year, blank);
  const next = { ...view, ...updater(view) };
  if (year === plan.dataYear) return { ...plan, ...next };
  if (year < plan.dataYear) return { ...plan, yearArchive: { ...plan.yearArchive, [year]: next } };
  return { ...next, dataYear: year, yearArchive: { ...plan.yearArchive, [plan.dataYear]: pickYear(plan) } };
}
