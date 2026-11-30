import { test, expect } from '@playwright/test';
import { TaxPlannerPage } from '../pages/taxLogic/TaxPlannerPage.js';

// Inputs the shared grid shows beyond the basic ones: each must move the tax and restore it when reverted.
// Head counts take 1; baht fields take 10,000 so the whole-baht result visibly moves.
const GRID_FIELDS = { children2: '1', disabledCare: '1', antenatalCare: '10000', spouseLifeInsurance: '10000', donationEdu: '10000', pvdManual: '10000' };

test.describe('[TS-GRID] shared deduction grid inputs change the result', () => {
  for (const [field, value] of Object.entries(GRID_FIELDS)) {
    test(`[TC-GRID-WEB-${field}][FE-IT][Success] ${field}: edit changes the tax, revert restores it`, async ({ page }) => {
      const taxPage = new TaxPlannerPage(page);
      await taxPage.gotoAndReset();
      await taxPage.fillBaseSalary(90000);
      await taxPage.goToStep(3);
      const input = page.getByTestId(`txt_${field}_taxPage`);
      const baselineAmount = await taxPage.stickyResultValue.textContent();
      await input.fill(value);
      await input.blur();
      await expect(taxPage.stickyResultValue).not.toHaveText(baselineAmount);
      await input.fill('0');
      await input.blur();
      await expect(taxPage.stickyResultValue).toHaveText(baselineAmount);
    });
  }
});
