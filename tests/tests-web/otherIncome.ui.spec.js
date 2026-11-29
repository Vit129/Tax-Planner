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
  await taxPage.changeEntryType(0, '5');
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
