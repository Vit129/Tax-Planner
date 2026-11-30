import { test, expect } from '@playwright/test';
import { OtherIncomePage } from '../pages/otherIncome/OtherIncomePage.js';
import { OTHER_INCOME_JOURNEY } from '../fixtures/otherIncome/scenarios.data.js';

test('[TC-OTHER-WEB-001][FE-IT][Success] other income updates the annual tax and survives reload', async ({ page }) => {
  const taxPage = new OtherIncomePage(page);
  await taxPage.gotoAndReset();
  await taxPage.fillBaseSalary(OTHER_INCOME_JOURNEY.monthlySalary);
  const baseline = await taxPage.stickyTaxMeta.textContent();
  await taxPage.addFreelanceIncome(OTHER_INCOME_JOURNEY);
  await expect(taxPage.stickyTaxMeta).not.toHaveText(baseline);
  await page.reload();
  await taxPage.expectPersistedEntry(OTHER_INCOME_JOURNEY);
  await taxPage.showSummary();
  await expect(taxPage.summaryBanner).toContainText('90');
  await expect(taxPage.incomeSummary).toContainText('200,000');
});

test('[TC-OTHER-WEB-002][FE-IT][Edge] changing the income type to 40(5) keeps the page rendering and updates the tax', async ({ page }) => {
  const taxPage = new OtherIncomePage(page);
  await taxPage.gotoAndReset();
  await taxPage.fillBaseSalary(OTHER_INCOME_JOURNEY.monthlySalary);
  await taxPage.addFreelanceIncome(OTHER_INCOME_JOURNEY);
  const before = await taxPage.stickyTaxMeta.textContent();
  await taxPage.changeEntryType(0, '40_5');
  await taxPage.expectOtherIncomeFormStillRenders();
  await taxPage.gross.fill(String(OTHER_INCOME_JOURNEY.income));
  await expect(taxPage.stickyTaxMeta).not.toHaveText(before);
  await page.reload();
  await taxPage.expectOtherIncomeFormStillRenders();
});

test('[TC-OTHER-WEB-003][FE-IT][Edge] withholding cannot exceed the gross amount of the entry', async ({ page }) => {
  const taxPage = new OtherIncomePage(page);
  await taxPage.gotoAndReset();
  await taxPage.addFreelanceIncome({ income: 50000, withholding: 0 });
  await taxPage.fillWithholding(0, 80000);
  await taxPage.expectWithholding(0, 50000);
});

const LEGACY_RENT = { type: '5', subType: 'building', gross: 200000, withholding: 3000, treatment: 'included', expenses: 40000 };

test('[TC-OTHER-WEB-004][FE-IT][Success] a plan saved in the legacy shape loads into the shared editor and is saved in core shape', async ({ page }) => {
  const taxPage = new OtherIncomePage(page);
  await taxPage.loadLegacyPlan([LEGACY_RENT]);
  await taxPage.expectPersistedEntry({ income: 200000, withholding: 3000 });
  await expect(taxPage.page.getByTestId('txt_otherIncomeActualExpense-0_taxPage')).toHaveValue('40000');
  const backup = JSON.parse(await taxPage.storedKey('TAX_PLANNER_DATA_V2_LEGACY_OTHER_INCOME'));
  expect(backup).toEqual([LEGACY_RENT]);
  await expect.poll(async () => {
    const saved = JSON.parse(await taxPage.storedKey('TAX_PLANNER_DATA_V2'));
    return { legacyKey: 'otherIncome' in saved, core: saved.otherIncomes?.[0]?.category, amount: saved.otherIncomes?.[0]?.amount };
  }).toEqual({ legacyKey: false, core: '40_5', amount: 200000 });
});

test('[TC-OTHER-WEB-005][FE-IT][Edge] a legacy entry whose treatment needs a decision shows the review notice until confirmed', async ({ page }) => {
  const taxPage = new OtherIncomePage(page);
  await taxPage.loadLegacyPlan([{ ...LEGACY_RENT, treatment: 'excluded', exclusionKind: 'final' }]);
  await taxPage.goToStep(1);
  await taxPage.otherTab.click();
  await expect(taxPage.legacyConfirm(0)).toBeVisible();
  await taxPage.legacyConfirm(0).click();
  await expect(taxPage.legacyConfirm(0)).toHaveCount(0);
});

test('[TC-OTHER-WEB-006][FE-IT][Success] the other-income tab sits inside the wizard step: no portal node is added', async ({ page }) => {
  const taxPage = new OtherIncomePage(page);
  await taxPage.gotoAndReset();
  await taxPage.goToStep(1);
  await expect(page.locator('#wizardContainer [role="tablist"]')).toHaveCount(1);
  await expect(page.locator('.income-category-panel')).toHaveCount(0);
  await taxPage.otherTab.click();
  await expect(taxPage.addIncome).toBeVisible();
});
