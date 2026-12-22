import { expect, test, type Locator, type Page } from '@playwright/test';


const EPSILON = 0.5;

async function panelOf(trigger: Locator): Promise<Locator> {
  const id = await trigger.getAttribute('aria-controls');
  expect(id).toBeTruthy();
  return trigger.page().locator(`[id="${id}"]`);
}

async function clearance(
  page: Page,
  panel: Locator,
  pad: number
): Promise<number | null> {
  const box = await panel.boundingBox();
  const viewport = page.viewportSize();
  if (!box || !viewport) return null;
  return Math.min(
    box.x - pad,
    box.y - pad,
    viewport.width - pad - (box.x + box.width),
    viewport.height - pad - (box.y + box.height)
  );
}

async function expectInsideViewport(
  page: Page,
  panel: Locator,
  pad = 0
): Promise<void> {
  await expect
    .poll(() => clearance(page, panel, pad))
    .toBeGreaterThanOrEqual(-EPSILON);
}

test.describe('floating collision', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 600 });
    await page.goto('/collision.html');
  });

  test('top-right popover shifts fully inside the viewport', async ({
    page,
  }) => {
    const trigger = page.getByRole('button', {name: 'Corner popover'});
    await trigger.click();
    const panel = await panelOf(trigger);
    await expect(panel).toBeVisible();
    await expectInsideViewport(page, panel);
  });

  test('collisionPadding keeps the panel 16px inside every edge', async ({
    page,
  }) => {
    const trigger = page.getByRole('button', {name: 'Padded popover'});
    await trigger.click();
    const panel = await panelOf(trigger);
    await expect(panel).toBeVisible();
    await expectInsideViewport(page, panel, 16);
  });

  test('bottom dropdown menu flips above its trigger', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Bottom menu' });
    await trigger.click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await expectInsideViewport(page, menu);

    const triggerBox = await trigger.boundingBox();
    const menuBox = await menu.boundingBox();
    expect(triggerBox).not.toBeNull();
    expect(menuBox).not.toBeNull();
    expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(
      triggerBox!.y + EPSILON
    );
  });

  test('left-edge tooltip stays inside the viewport', async ({ page }) => {
    const trigger = page.getByText('Left-edge tooltip', {exact: true});
    await trigger.hover();
    const tip = page.getByRole('tooltip');
    await expect(tip).toBeVisible();
    await expectInsideViewport(page, tip);
  });

  test('narrow viewport still shifts the popover inside', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 420, height: 560 });
    const trigger = page.getByRole('button', {name: 'Corner popover'});
    await trigger.click();
    const panel = await panelOf(trigger);
    await expect(panel).toBeVisible();
    await expectInsideViewport(page, panel);
  });

  test('flipped menu tracks its trigger after scroll', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Bottom menu' });
    await trigger.click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await expectInsideViewport(page, menu);

    await page.evaluate(() => window.scrollBy(0, 150));
    await expectInsideViewport(page, menu);

    const triggerBox = await trigger.boundingBox();
    const menuBox = await menu.boundingBox();
    expect(triggerBox).not.toBeNull();
    expect(menuBox).not.toBeNull();
    expect(Math.abs(triggerBox!.y - (menuBox!.y + menuBox!.height)))
      .toBeLessThanOrEqual(12);
  });

  test('corner popover re-places after viewport resize', async ({ page }) => {
    const trigger = page.getByRole('button', {name: 'Corner popover'});
    await trigger.click();
    const panel = await panelOf(trigger);
    await expect(panel).toBeVisible();
    await expectInsideViewport(page, panel);

    await page.setViewportSize({ width: 560, height: 480 });
    await expectInsideViewport(page, panel);
  });
});
