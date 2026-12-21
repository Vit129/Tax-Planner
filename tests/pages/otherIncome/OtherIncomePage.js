import { expect } from '@playwright/test';
import { TaxPlannerPage } from '../taxLogic/TaxPlannerPage.js';
import STRINGS from '../../../src/config/strings.js';

const baht = (value) => Number(value).toLocaleString('en-US');

export class OtherIncomePage extends TaxPlannerPage {
  constructor(page) {
    super(page);
    // Shared tax-ui other-income tab: ids are `<name>-<index>_taxPage`
    this.otherTab = page.getByTestId('tab_otherIncome_taxPage');
    this.addIncome = page.getByTestId('btn_addOtherIncome_taxPage');
    this.gross = page.getByTestId('txt_otherIncomeAmount-0_taxPage');
    this.withholding = page.getByTestId('txt_otherIncomeWithholding-0_taxPage');
    this.summaryBanner = page.getByTestId('summary-tax-form-banner');
    this.incomeSummary = page.getByText(STRINGS.OTHER_SUMMARY, { exact: false });
  }

  async addFreelanceIncome({ income, withholding }) {
    await this.otherTab.click();
    await this.addIncome.click();
    await this.gross.fill(String(income));
    await this.withholding.fill(String(withholding));
  }

  async fillWithholding(index, value) {
    await this.page.getByTestId(`txt_otherIncomeWithholding-${index}_taxPage`).fill(String(value));
    await this.page.getByTestId(`txt_otherIncomeWithholding-${index}_taxPage`).blur();
  }

  async expectWithholding(index, value) {
    await expect(this.page.getByTestId(`txt_otherIncomeWithholding-${index}_taxPage`)).toHaveValue(baht(value));
  }

  async changeEntryType(index, type) {
    await this.page.getByTestId(`cmb_otherIncomeType-${index}_taxPage`).selectOption(type);
  }

  async expectOtherIncomeFormStillRenders() {
    await this.goToStep(1);
    await this.otherTab.click();
    await expect(this.addIncome).toBeVisible();
    await expect(this.gross).toBeVisible();
  }

  async expectPersistedEntry({ income, withholding }) {
    await this.goToStep(1);
    await this.otherTab.click();
    await expect(this.gross).toHaveValue(baht(income));
    await expect(this.withholding).toHaveValue(baht(withholding));
  }

  /** Seeds a plan saved by an older version (other income in the legacy entry shape) and reloads. */
  async loadLegacyPlan(otherIncome) {
    await this.page.goto('/');
    await this.page.evaluate((entries) => {
      localStorage.clear();
      localStorage.setItem('TAX_PLANNER_DATA_V2', JSON.stringify({ companies: [], deductions: {}, foreignIncome: 0, otherIncome: entries, isSampleMode: false }));
    }, otherIncome);
    await this.page.reload();
    await expect(this.appHeader).toBeVisible();
  }

  async storedKey(key) {
    return this.page.evaluate((k) => localStorage.getItem(k), key);
  }

  actualExpense(index) { return this.page.getByTestId(`txt_otherIncomeActualExpense-${index}_taxPage`); }

  get wizardTabList() { return this.page.locator('#wizardContainer [role="tablist"]'); }

  get legacyPortalPanel() { return this.page.locator('.income-category-panel'); }

  legacyConfirm(index) { return this.page.getByTestId(`btn_otherIncomeLegacyConfirm-${index}_taxPage`); }

  async showSummary() {
    if (await this.wizardStepper.isVisible()) await this.toggleModeBtn.click();
    await expect(this.summaryBanner).toBeVisible();
  }
}
