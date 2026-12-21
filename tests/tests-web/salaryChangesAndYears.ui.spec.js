import { test, expect } from '@playwright/test';
import { TaxPlannerPage } from '../pages/taxLogic/TaxPlannerPage.js';
import { SHAPE_FIXTURE } from '../fixtures/taxLogic/scenarios.data.js';

test('[TC-CHANGES-WEB-001][FE-IT][Success] back pay and a mid-year PVD % change the tax and survive a reload', async ({ page }) => {
  const taxPage = new TaxPlannerPage(page);
  await taxPage.loadV2Fixture(SHAPE_FIXTURE);
  await taxPage.goToStep(1);
  await taxPage.ensureCompanyOptionsOpen(0);
  await expect(taxPage.stickyTaxMeta).toContainText('฿35,410');

  await taxPage.backPayCheckbox().check();
  await expect(taxPage.backPayAmount()).toHaveValue('5,000'); // 2 months x 2,500
  // +5,000 income and +150 PVD at 15%
  await expect(taxPage.stickyTaxMeta).toContainText('฿36,137');

  await taxPage.addPvdRate(7, 5, 5);
  // 6 months x 54,500 x 2% more PVD = 6,540 less net income
  await expect(taxPage.stickyTaxMeta).toContainText('฿35,156');

  await page.reload();
  await expect(taxPage.stickyTaxMeta).toContainText('฿35,156');
  await taxPage.goToStep(1);
  await taxPage.ensureCompanyOptionsOpen(0);
  await expect(taxPage.backPayCheckbox()).toBeChecked();
  await expect(taxPage.pvdRateRow()).toBeVisible();
});

test('[TC-YEARS-WEB-001][FE-IT][Success] from January both tax years are open and never mix', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-02-10T10:00:00+07:00'));
  const taxPage = new TaxPlannerPage(page);
  await taxPage.loadV2Fixture(SHAPE_FIXTURE);
  await expect(taxPage.taxYearBtn(2026)).toHaveAttribute('aria-pressed', 'true');
  await expect(taxPage.stickyTaxMeta).toContainText('฿35,410');

  await taxPage.taxYearBtn(2027).click();
  await taxPage.goToStep(1);
  await expect(taxPage.salaryInput(0)).toHaveValue('54,500');
  await taxPage.setRmf(7000);

  await taxPage.taxYearBtn(2026).click();
  await expect(taxPage.rmfInput).toHaveValue('5,000');
  await expect(taxPage.stickyTaxMeta).toContainText('฿35,410');

  await page.reload();
  await expect(taxPage.stickyTaxMeta).toContainText('฿35,410');
  await taxPage.taxYearBtn(2027).click();
  await taxPage.goToStep(4);
  await expect(taxPage.rmfInput).toHaveValue('7,000');
});

test('[TC-YEARS-WEB-002][FE-IT][Edge] from July only the current year is shown', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-21T10:00:00+07:00'));
  const taxPage = new TaxPlannerPage(page);
  await taxPage.loadV2Fixture(SHAPE_FIXTURE);
  await expect(taxPage.taxYearBtn(2026)).toHaveCount(0);
});
