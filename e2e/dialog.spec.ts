import { expect, test } from '@playwright/test';

import { waitForOpenAnimationToSettle } from './animation';


test.describe('Dialog', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('showModal promotes the dialog and moves focus inside', async ({ page }) => {
    const dialog = page.locator('dialog');
    await expect(dialog).toBeHidden();

    await page.locator('#dialog-opener').click();
    await expect(dialog).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Confirm action' })).toBeVisible();

    await expect
      .poll(() => dialog.evaluate((el) => el.matches(':modal')))
      .toBe(true);
    await expect
      .poll(() => dialog.evaluate((el) => el.contains(document.activeElement)))
      .toBe(true);
    await waitForOpenAnimationToSettle(dialog);
  });

  test('Escape closes the dialog and returns focus to the opener', async ({ page }) => {
    const opener = page.locator('#dialog-opener');
    await opener.click();
    const dialog = page.locator('dialog');
    await expect(dialog).toBeVisible();
    await waitForOpenAnimationToSettle(dialog);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect
      .poll(() => dialog.evaluate((el) => (el as HTMLDialogElement).open))
      .toBe(false);
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id))
      .toBe('dialog-opener');
  });

  test('clicking the backdrop closes the dialog', async ({ page }) => {
    await page.locator('#dialog-opener').click();
    const dialog = page.locator('dialog');
    await expect(dialog).toBeVisible();
    await waitForOpenAnimationToSettle(dialog);

    await page.mouse.click(8, 8);
    await expect(dialog).toBeHidden();
  });
});
