import {
  estimateCompanyWithholding,
  evalNumber,
  getAnnualExtraIncome,
  getCompanyAnnuals,
  getCompanyIncome,
} from '@vit129/thai-tax-core';
import { toCoreCompany } from './coreInputs.js';

/** Per-company summary; every amount comes from the shared engine so it matches the plan total. */
export function getCompanyBreakdown(company, rules) {
  const core = toCoreCompany(company);
  const { salary, bonus, pvdEmp, pvdCo } = getCompanyAnnuals(core);
  const whEst = estimateCompanyWithholding(core, rules);
  const whReal = core.withholdingTax !== null;

  return {
    salary,
    extra: getAnnualExtraIncome(core),
    bonus,
    income: getCompanyIncome(core),
    pvd: Math.round(pvdEmp),
    pvdCo: Math.round(pvdCo),
    whEst,
    whReal,
    wh: whReal ? evalNumber(core.withholdingTax) : whEst,
  };
}
