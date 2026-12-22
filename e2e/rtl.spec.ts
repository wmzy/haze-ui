import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';


const WCAG_TAGS = [
  'wcag2a',
  'wcag21a',
  'wcag2aa',
  'wcag21aa',
  'wcag22a',
  'wcag22aa',
];

async function scan(page: Page) {
  const results = await new AxeBuilder({page})
    .withTags(WCAG_TAGS)
    .include('#root')
    .analyze();
  const summary = results.violations
    .map(
      (v) =>
        `${v.id} (${v.impact}): ${v.help} → ${v.nodes
          .map((n) => n.target.join(' '))
          .join('; ')}`
    )
    .join('\n');
  expect(summary || 'no violations', summary).toBe('no violations');
}

async function makeRtl(page: Page) {
  await page.addInitScript(() => {
    const apply = () => {
      document.documentElement.dir = 'rtl';
    };
    if (document.documentElement) {
      apply();
    } else {
      document.addEventListener('readystatechange', apply, {once: true});
    }
  });
}

const RTL_PAGES = [
  '/components/button',
  '/components/pagination',
  '/components/chatcontainer',
] as const;

test.describe('rtl baseline', () => {
  for (const path of RTL_PAGES) {
    test(`${path} renders RTL with zero axe violations`, async ({page}) => {
      await makeRtl(page);
      await page.goto(path);

      const direction = await page.evaluate(
        () => getComputedStyle(document.documentElement).direction
      );
      expect(direction).toBe('rtl');

      await scan(page);
    });
  }
});

test.describe('rtl floating mirror', () => {
  test.beforeEach(async ({page}) => {
    await makeRtl(page);
    await page.goto('/components/rtl-floating');
    const direction = await page.evaluate(
      () => getComputedStyle(document.documentElement).direction
    );
    expect(direction).toBe('rtl');
  });

  test('start-aligned popover hugs the trigger right edge under RTL', async ({page}) => {
    const trigger = page.getByRole('button', {name: 'Popover trigger'});
    const panel = page.locator(
      `#${await trigger.getAttribute('aria-controls')}`
    );
    await expect(panel).toBeVisible();

    const t = await trigger.boundingBox();
    const p = await panel.boundingBox();
    expect(t && p).toBeTruthy();

    expect(Math.abs(p!.x + p!.width - (t!.x + t!.width))).toBeLessThanOrEqual(1);
    expect(p!.y).toBeGreaterThanOrEqual(t!.y + t!.height - 1);
  });

  test('inline-start tooltip lands on the trigger physical right under RTL', async ({page}) => {
    const trigger = page.locator('[aria-describedby]');
    const popoverTrigger = page.getByRole('button', {name: 'Popover trigger'});
    const popover = page.locator(
      `#${await popoverTrigger.getAttribute('aria-controls')}`
    );
    await expect(popover).toBeVisible();

    await trigger.hover();
    const bubble = page.locator(
      `#${await trigger.getAttribute('aria-describedby')}`
    );
    await expect(bubble).toBeVisible();

    const t = await trigger.boundingBox();
    const b = await bubble.boundingBox();
    expect(t && b).toBeTruthy();

    expect(b!.x).toBeGreaterThanOrEqual(t!.x + t!.width - 1);
    expect(b!.x).toBeLessThanOrEqual(t!.x + t!.width + 8);
  });
});
