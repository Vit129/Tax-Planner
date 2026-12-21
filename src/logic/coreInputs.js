import { evalNumber, getCompanyIncome } from '@vit129/thai-tax-core';
import {
  isCompanyActiveMonth,
  getCompanyMonthlySalaries,
} from './companyLogic.js';

/**
 * Converts a Tax-Planner company object into the shared CoreCompany shape
 * expected by @vit129/tax-ui and @vit129/thai-tax-core (with sparse months{}).
 */
export function toCoreCompany(tpCompany) {
  const c = tpCompany || {};
  const startMonth = Math.max(1, Math.min(12, Math.round(evalNumber(c.startMonth)) || 1));
  const endMonth = Math.max(1, Math.min(12, Math.round(evalNumber(c.endMonth)) || 12));
  const salaries = getCompanyMonthlySalaries(c);

  const dense = salaries.map((sal, idx) => {
    const m = idx + 1;
    const ot = isCompanyActiveMonth(c, m)
      ? evalNumber(c.otMonthly?.[m] ?? c.otMonthly?.[String(m)])
      : 0;
    return {
      salary: sal,
      totalIncome: sal + ot,
    };
  });

  const months = {};
  dense.forEach((d, idx) => {
    const prev = idx > 0 ? dense[idx - 1] : null;
    if (!prev || prev.salary !== d.salary || prev.totalIncome !== d.totalIncome) {
      months[String(idx + 1)] = { salary: d.salary, totalIncome: d.totalIncome };
    }
  });

  const last = dense[11] || { salary: 0, totalIncome: 0 };
  const whRaw = String(c.withholdingTax ?? '').trim();
  const withholdingTax = whRaw === '' ? null : evalNumber(whRaw);

  const bonusFixMonths = evalNumber(c.bonusFixedMonths ?? c.bonusFixMonths);
  const bonusPerformance = evalNumber(c.bonusVariable) + evalNumber(c.bonusPerformance);
  const pvdEmpRate = evalNumber(c.pvdRateEmp ?? c.pvdEmpRate);
  const pvdCoRate = evalNumber(c.pvdRateCo ?? c.pvdCoRate);

  const core = {
    ...(c.id != null ? { id: c.id } : {}),
    name: c.name ?? '',
    months,
    monthlySalary: last.salary,
    totalMonthlyIncome: last.totalIncome,
    startMonth,
    endMonth,
    bonusFixMonths,
    bonusPerformance,
    bonusVariable: 0,
    pvdEmpRate,
    pvdCoRate,
    withholdingTax,
    backPay: c.backPay || {},
    pvdRateByMonth: c.pvdRateByMonth || {},
  };
  return { ...core, compIncome: getCompanyIncome(core) };
}

// First defined value wins: the shared grid's key, then the key older saved plans used.
const pick = (d, ...keys) => evalNumber(d[keys.find((k) => d[k] != null)]);

/**
 * Maps Tax-Planner state to the TaxCoreInputs the shared engine reads.
 * Saved plans written before the shared grid keep their old key names (children2018PlusCount, disabledCareCount, donationEducation).
 */
export function toCoreInputs(companies, deductions, foreignIncome = 0, otherIncomes = []) {
  const d = deductions || {};
  return {
    companies: (companies || []).map(toCoreCompany),
    otherIncomes: Array.isArray(otherIncomes) ? otherIncomes : [],
    foreignIncome: evalNumber(foreignIncome),
    spouse: Boolean(d.hasSpouse ?? d.spouse),
    children: pick(d, 'childrenCount'),
    children2: pick(d, 'children2', 'children2018PlusCount'),
    parents: pick(d, 'parentsCount'),
    disabledCare: pick(d, 'disabledCare', 'disabledCareCount'),
    antenatalCare: pick(d, 'antenatalCare'),
    spouseLifeInsurance: pick(d, 'spouseLifeInsurance'),
    lifeInsurance: pick(d, 'lifeInsurance'),
    healthInsurance: pick(d, 'healthInsurance'),
    pensionInsurance: pick(d, 'pensionInsurance'),
    parentHealthInsurance: pick(d, 'parentsHealthInsurance'),
    rmf: pick(d, 'rmf'),
    ssf: pick(d, 'ssf'),
    // Tax-Planner calls the National Savings Fund `gpf`; the shared model and tax-core call it `nsf`.
    nsf: pick(d, 'gpf', 'nsf'),
    thaiEsg: pick(d, 'thaiEsg'),
    easyEReceipt: pick(d, 'easyEReceipt'),
    mortgageInterest: pick(d, 'mortgageInterest'),
    solarRooftop: pick(d, 'solarRooftop'),
    artSoftPower: pick(d, 'artSoftPower'),
    socialEnterprise: pick(d, 'socialEnterprise'),
    donationNormal: pick(d, 'donationGeneral', 'donation'),
    donationEdu: pick(d, 'donationEdu', 'donationEducation'),
    donationParty: pick(d, 'donationParty'),
    pvdManual: pick(d, 'pvdManual'),
  };
}
