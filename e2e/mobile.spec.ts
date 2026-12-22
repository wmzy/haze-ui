import { expect, test, type Locator, type Page } from '@playwright/test';

import { waitForOpenAnimationToSettle } from './animation';


async function dragSheetDown(
  page: Page,
  sheet: Locator,
  distance: number
): Promise<void> {
  const box = await sheet.boundingBox();
  expect(box).not.toBeNull();
  const startX = box!.x + box!.width / 2;
  const startY = box!.y + 80;
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  for (let dy = 10; dy <= distance; dy += 10) {
    await page.mouse.move(startX, startY + dy, { steps: 2 });
  }
}

test.describe('BottomSheet drag dismiss', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/components/mobile');
    await page.locator('#sheet-opener').click();
  });

  test('drag follows the finger and dismisses through onClose past the threshold', async ({
    page,
  }) => {
    const sheet = page.locator('#mobile-sheet');
    await expect(sheet).toBeVisible();
    await waitForOpenAnimationToSettle(sheet.locator('..'));

    await dragSheetDown(page, sheet, 200);
    await expect
      .poll(() => sheet.evaluate((el) => el.style.transform))
      .toBe('translateY(200px)');

    await page.mouse.up();
    await expect(sheet).toBeHidden();
    await expect(page.locator('#sheet-close-count')).toHaveText('1');
  });

  test('short drag springs back and keeps the sheet open', async ({ page }) => {
    const sheet = page.locator('#mobile-sheet');
    await expect(sheet).toBeVisible();
    await waitForOpenAnimationToSettle(sheet.locator('..'));
    const restingTop = (await sheet.boundingBox())!.y;

    await dragSheetDown(page, sheet, 40);
    await expect
      .poll(() => sheet.evaluate((el) => el.style.transform))
      .toBe('translateY(40px)');
    await page.mouse.up();

    await expect
      .poll(async () => (await sheet.boundingBox())!.y, { timeout: 2_000 })
      .toBeCloseTo(restingTop, 0);
    await expect(sheet).toBeVisible();
    await expect(page.locator('#sheet-close-count')).toHaveText('0');
  });
});

test.describe('Drawer on phone viewport', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/components/mobile');
    await page.locator('#drawer-opener').click();
  });

  test('covers the full height and pins to the right edge at 320px', async ({
    page,
  }) => {
    const drawer = page.locator('dialog').filter({ hasText: 'Drawer body' });
    await expect(drawer).toBeVisible();
    await waitForOpenAnimationToSettle(drawer);

    await expect
      .poll(() => drawer.evaluate((el) => el.matches(':modal')))
      .toBe(true);

    const viewport = page.viewportSize()!;
    const box = (await drawer.boundingBox())!;
    expect(box.width).toBeCloseTo(320, 0);
    expect(box.width).toBeLessThanOrEqual(viewport.width * 0.85 + 1);
    expect(box.height).toBeCloseTo(viewport.height, 0);
    expect(box.x + box.width).toBeCloseTo(viewport.width, 0);
  });

  test('Escape runs the animated exit, closes, and restores opener focus', async ({
    page,
  }) => {
    const drawer = page.locator('dialog').filter({ hasText: 'Drawer body' });
    await expect(drawer).toBeVisible();
    await waitForOpenAnimationToSettle(drawer);

    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.id))
      .toBe('drawer-opener');
  });
});

test.describe('Dialog on small screens', () => {
  test('width clamps to the narrow viewport without horizontal overflow', async ({
    page,
  }) => {
    await page.goto('/components/mobile');
    await page.locator('#dialog-opener').click();

    const dialog = page.getByRole('dialog', { name: 'Confirm action' });
    await expect(dialog).toBeVisible();
    await waitForOpenAnimationToSettle(dialog);

    const viewport = page.viewportSize()!;
    const box = (await dialog.boundingBox())!;
    expect(box.width).toBeCloseTo(viewport.width, 0);
    expect(box.x).toBeGreaterThanOrEqual(-0.5);
    expect(box.x + box.width).toBeLessThanOrEqual(viewport.width + 0.5);
  });
});

test.describe('Popover tap', () => {
  test('opens on tap, anchors below the trigger, light-dismisses on outside tap', async ({
    page,
  }) => {
    await page.goto('/components/mobile');

    const trigger = page.getByRole('button', { name: 'Popover trigger' });
    const triggerBox = await trigger.boundingBox();
    expect(triggerBox).not.toBeNull();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');

    await page.touchscreen.tap(
      triggerBox!.x + triggerBox!.width / 2,
      triggerBox!.y + triggerBox!.height / 2
    );

    const panelId = await trigger.getAttribute('aria-controls');
    expect(panelId).not.toBeNull();
    const panel = page.locator(`[id="${panelId}"]`);
    await expect(panel).toBeVisible();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect
      .poll(() => panel.evaluate((el) => el.matches(':popover-open')))
      .toBe(true);

    const panelBox = (await panel.boundingBox())!;
    expect(panelBox.y).toBeGreaterThanOrEqual(
      triggerBox!.y + triggerBox!.height
    );
    expect(panelBox.x).toBeLessThan(triggerBox!.x + triggerBox!.width);
    expect(panelBox.x + panelBox.width).toBeGreaterThan(triggerBox!.x);

    const viewport = page.viewportSize()!;
    await page.touchscreen.tap(8, viewport.height - 8);
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(panel).toBeHidden();
  });
});
