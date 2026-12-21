import {
  TAX_YEAR,
  TAX_YEAR_CE,
  SAMPLE_RMF_FUNDS,
  SAMPLE_PVD_FUNDS,
} from '../config/taxRules.js';
import {
  RULES_2569,
  calculateTax,
  calculateDeductions,
  calculateLimits,
  calculateComprehensiveTax,
  getMarginalTaxRate as coreMarginalTaxRate,
  getDerivedTaxYear,
  isExcludedFromFiling,
  monthsLeftInTaxYear,
  evalNumber,
  generateAiRmfPrompt as generateCoreAiRmfPrompt,
} from '@vit129/thai-tax-core';
import STRINGS from '../config/strings.js';
import { getCompanyBreakdown } from './companyBreakdown.js';
import { toCoreInputs } from './coreInputs.js';

const RULES = RULES_2569;
const BRACKETS = RULES.TAX_BRACKETS;

/** Progressive personal income tax (90/91), whole baht, from the shared engine. */
export function calculateProgressiveTax(netIncome) {
  return Math.round(calculateTax(netIncome, RULES));
}

/** Marginal tax rate for a net income (e.g. 0.15 for 15%). */
export function getMarginalTaxRate(netIncome) {
  return coreMarginalTaxRate(netIncome, RULES);
}

/** Upper bound of the bracket below the one holding this net income. */
export function getBracketFloor(netIncome) {
  let prevMax = 0;
  for (const bracket of BRACKETS) {
    if (netIncome <= bracket.max) return prevMax;
    prevMax = bracket.max;
  }
  return prevMax;
}

/**
 * Master tax calculation: the shared tax-core engine, shaped for the Tax-Planner screens.
 * `otherIncome` is the core OtherIncomeItem list. Amounts are shown in whole baht, as before.
 */
export function calculateTaxPlan(companies, deductionsInput, foreignIncome = 0, extraRmf = 0, extraEsg = 0, otherIncome = []) {
  const cos = companies || [];
  const inputs = toCoreInputs(cos, deductionsInput, foreignIncome, otherIncome);
  const scenario = { rmfOverride: inputs.rmf + extraRmf, thaiEsgOverride: inputs.thaiEsg + extraEsg };
  const core = calculateDeductions(inputs, scenario, RULES, STRINGS.DEDUCTION_ITEM_LABELS);
  const limits = calculateLimits(inputs, scenario, RULES);
  const income = core.incomeDetails;

  const companyBreakdowns = cos.map((c) => getCompanyBreakdown(c, RULES));
  const deductionItems = core.items.map(([label, amount]) => ({ label, amount: Math.round(amount) }));
  const deductions = deductionItems.reduce((acc, item) => acc + item.amount, 0);
  const totalIncome = core.totalAssessableIncome;
  const netIncome = Math.max(0, totalIncome - core.expenses - deductions);

  const methods = calculateComprehensiveTax(netIncome, income.method2EligibleIncome, income.totalDividendCredit, RULES);
  const applies = income.method2EligibleIncome >= RULES.METHOD2_MIN_INCOME;
  const taxMethods = {
    applies,
    progressiveTax: methods.method1Tax,
    calculated: applies ? income.method2EligibleIncome * RULES.METHOD2_TAX_RATE : 0,
    exempt: applies && methods.method2Tax === 0,
    selectedMethod: methods.selectedMethod === 'method2' ? 2 : 1,
  };
  const taxPayable = Math.round(methods.finalTaxPayable);
  const marginalRate = getMarginalTaxRate(netIncome);
  const bracketFloor = getBracketFloor(netIncome);
  const neededToDropBracket = marginalRate > 0 ? Math.max(0, netIncome - bracketFloor) : 0;
  const rmfRoom = limits.rmf.remain;
  const recommendedRmf =
    !taxMethods.applies && marginalRate > 0 && neededToDropBracket > 0 && neededToDropBracket <= rmfRoom
      ? neededToDropBracket
      : 0;

  const totalWithholding = companyBreakdowns.reduce((acc, c) => acc + c.wh, 0) + income.totalWithholding;
  const whRealAll = companyBreakdowns.length > 0 && companyBreakdowns.every((c) => c.whReal);
  const settlementDiff = totalWithholding + income.totalDividendCredit - taxPayable;

  const items = inputs.otherIncomes;
  const otherIncomeSummary = {
    includedIncome: income.totalOtherIncome,
    excludedIncome: items.reduce((acc, i) => acc + (isExcludedFromFiling(i, items) ? evalNumber(i.amount) : 0), 0),
    withholding: income.totalWithholding,
    dividendTaxCredit: income.totalDividendCredit,
    form: income.totalOtherIncome > 0 ? '90' : income.salaryIncome40_1 > 0 ? '91' : null,
    incompleteCategories: income.incompleteIncomeCategories,
  };

  return {
    companyBreakdowns,
    otherIncomeSummary,
    taxMethods,
    domesticIncome: income.salaryIncome40_1,
    foreignIncome: income.foreignIncome,
    totalIncome,
    expenses: core.expenses,
    deductions,
    deductionItems,
    ssDeduction: core.socialSecurity,
    netIncome,
    taxPayable,
    marginalRate,
    bracketFloor,
    neededToDropBracket,
    recommendedRmf,
    totalWithholding,
    whRealAll,
    settlementDiff,
    settlement: Math.abs(settlementDiff),
    isRefund: settlementDiff >= 0,
    rmfCap: limits.rmf.max,
    rmfUsed: core.rmfUsed,
    rmfRoom,
    pvdCap: limits.pvd.max,
    pvdUsed: core.pvdUsed,
    pvdRoom: limits.pvd.remain,
    pensionUsed: core.penUsed,
    gpfUsed: core.nsfUsed,
    retirementPoolUsed: core.retUsed,
    retirementPoolRemain: limits.totalRetire.remain,
    esgCap: limits.thaiEsg.max,
    esgUsed: core.thaiEsgUsed,
    esgRoom: limits.thaiEsg.remain,
    pvdEmployee: companyBreakdowns.reduce((acc, c) => acc + c.pvd, 0),
    pvdCompany: companyBreakdowns.reduce((acc, c) => acc + c.pvdCo, 0),
  };
}

/**
 * Pure function to compute tax year metadata and remaining months for DCA.
 */
export function getTaxYearMetadata(now = new Date(), ce = getDerivedTaxYear(now).ce) {
  const be = ce + 543;
  const fileBe = be + 1;
  return {
    ce,
    be,
    fileBe,
    monthsLeft: monthsLeftInTaxYear(now, ce),
    // Tax-Planner calculates with the 2569 rules only; the header warns for any other year.
    rulesSupported: ce === TAX_YEAR_CE,
    rulesYearCE: TAX_YEAR_CE,
  };
}

/**
 * Pure function to generate the AI prompt for RMF recommendations via @vit129/thai-tax-core.
 */
export function generateAiRmfPrompt({
  house = '',
  focus = '',
  held = '',
  budget = 0,
  monthsLeft = 0,
  ceYear = TAX_YEAR_CE,
  beYear = TAX_YEAR,
  marginalRatePct = 0,
  rmfFunds = SAMPLE_RMF_FUNDS,
  pvdFunds = SAMPLE_PVD_FUNDS,
}) {
  return generateCoreAiRmfPrompt({
    house,
    focus,
    held,
    budget,
    monthsLeft,
    ceYear,
    beYear,
    marginalRatePct,
    rmfFunds,
    pvdFunds,
  });
}
