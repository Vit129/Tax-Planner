// Invented fixtures only (this repo is public). Cases beyond the 14 golden salary scenarios: other income in the
// legacy Tax-Planner entry shape, plus the places where the shared engine intentionally differs (see `rule`).
const co = (name, startMonth, endMonth, baseSalary, extra = {}) => ({
  name, startMonth, endMonth, baseSalary, bonusFixedMonths: 0, bonusVariable: 0, pvdRateEmp: 0, pvdRateCo: 0, withholdingTax: '', ...extra,
});
const income = (type, gross, details = {}) => ({ type, gross, withholding: 0, treatment: 'included', ...details });

export const PARITY_EXTRA_CASES = [
  { id: 'oi-01', title: 'freelance 40(5) rent with actual expenses and withholding', companies: [], deductions: {}, otherIncome: [income('5', 1000000, { expenses: 300000, withholding: 50000 })] },
  { id: 'oi-02', title: 'Thai dividend with 20% corporate credit', companies: [], deductions: {}, otherIncome: [income('4', 80000, { electionGroup: 'thai_dividend', dividendCorpTaxRate: 0.2, withholding: 8000 })] },
  { id: 'oi-03', title: '40(8) at method-2 threshold with actual expenses', companies: [], deductions: {}, otherIncome: [income('8', 1200000, { expenseMethod: 'actual', actualExpense: 1100000, actualExpenseEntered: true })] },
  { id: 'oi-04', title: 'salary plus 40(2) freelance sharing the 100k expense cap', companies: [co('Co A', 1, 12, 40000)], deductions: {}, otherIncome: [income('2', 200000, { withholding: 3000 })] },
  { id: 'oi-05', title: '40(3) rights standard 50% and 40(6) medical standard 60%', companies: [co('Co A', 1, 12, 50000)], deductions: {}, otherIncome: [income('3', 300000, { subType: 'rights', expenseMethod: 'standard' }), income('6', 100000, { subType: 'medical', expenseMethod: 'standard' })] },
  { id: 'oi-06', title: 'exempt interest is left out of the return', companies: [co('Co A', 1, 12, 45000)], deductions: {}, otherIncome: [income('4', 30000, { electionGroup: 'interest', treatment: 'excluded', exclusionKind: 'exempt' })] },
  { id: 'oi-07', title: 'wages plus 40(8) income: PVD cap stays on wages only', companies: [co('Co A', 1, 12, 40000, { pvdRateEmp: 15, pvdRateCo: 3 })], deductions: {}, otherIncome: [income('8', 300000, { expenseMethod: 'actual', actualExpense: 100000, actualExpenseEntered: true })] },
  { id: 'oi-08', title: 'deduction inputs the shared grid shows (legacy key names)', companies: [co('Co A', 1, 12, 70000)], deductions: { hasSpouse: true, childrenCount: 1, children2018PlusCount: 1, disabledCareCount: 1, antenatalCare: 30000, spouseLifeInsurance: 8000, donationGeneral: 5000, donationEducation: 10000, donationParty: 5000, pvdManual: 12000 }, otherIncome: [] },
  { id: 'd-01', title: 'rmf, esg, pension, mortgage and donation on one salary', companies: [co('Co A', 1, 12, 90000, { bonusFixedMonths: 2 })], deductions: { lifeInsurance: 60000, healthInsurance: 20000, pensionInsurance: 120000, rmf: 80000, thaiEsg: 50000, mortgageInterest: 80000, donationGeneral: 20000, gpf: 30000, parentsHealthInsurance: 15000, parentsCount: 2 }, otherIncome: [] },
  // Intentional differences from the old Tax-Planner engine
  { id: 'diff-40-8', title: '40(8) with no actual expense entered: no standard expense, flagged incomplete', rule: '40(8) as core: flagged incomplete', companies: [], deductions: {}, otherIncome: [income('8', 500000)] },
  { id: 'diff-ss', title: 'two employers in the same months: social security 875 per month across employers', rule: 'SS per month across employers', companies: [co('Co A', 1, 6, 10000), co('Co B', 4, 12, 10000)], deductions: {}, otherIncome: [] },
  { id: 'diff-rmf-final', title: 'RMF cap base excludes final-tax interest', rule: 'RMF base excludes final-tax', companies: [co('Co A', 1, 12, 30000)], deductions: { rmf: 150000 }, otherIncome: [income('4', 200000, { electionGroup: 'interest', treatment: 'excluded', exclusionKind: 'final', withholding: 30000 })] },
  { id: 'diff-foreign', title: 'legacy foreignIncome field no longer shares the employment expense allowance', rule: 'legacy foreignIncome is not 40(1)/(2)', companies: [co('Co A', 1, 12, 8000)], deductions: {}, foreignIncome: 60000, otherIncome: [] },
];
