import { expect, test } from '@playwright/test';

test.describe('future platform capabilities', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/future.html');
  });

  test('theme classes expose the matching color-scheme', async ({ page }) => {
    await expect
      .poll(() =>
        page.locator('#theme-light').evaluate((el) => getComputedStyle(el).colorScheme)
      )
      .toBe('light');
    await expect
      .poll(() =>
        page.locator('#theme-dark').evaluate((el) => getComputedStyle(el).colorScheme)
      )
      .toBe('dark');
  });

  test('registered @property tokens are present in the stylesheet', async ({ page }) => {
    const hasTypedProperty = await page.evaluate(() => {
      for (const sheet of Array.from(document.styleSheets)) {
        let rules: CSSRuleList;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const rule of Array.from(rules)) {
          if (rule.cssText.includes('@property --haze-duration-fast')) {
            return true;
          }
        }
      }
      return false;
    });
    expect(hasTypedProperty).toBe(true);
  });

  test('Tabs compacts tab padding through a container query', async ({ page }) => {
    const tabPadding = () =>
      page
        .locator('#tabs-host [role="tab"]')
        .first()
        .evaluate((el) => getComputedStyle(el).paddingInlineStart);

    await expect.poll(tabPadding).toBe('16px');
    await page.locator('#tabs-host').evaluate((el) => {
      (el as HTMLElement).style.width = '320px';
    });
    await expect.poll(tabPadding).toBe('8px');
  });

  test('Toolbar truncates items through its container query when narrow', async ({
    page,
  }) => {
    const first = page.locator('#toolbar-host [role="toolbar"] button').first();
    const overflow = () =>
      first.evaluate((el) => getComputedStyle(el).textOverflow);
    await expect.poll(overflow).not.toBe('ellipsis');
    await page.locator('#toolbar-host').evaluate((el) => {
      (el as HTMLElement).style.width = '240px';
    });
    await expect.poll(overflow).toBe('ellipsis');
  });

  test('Descriptions aligns label and value in subgrid rows', async ({ page }) => {
    const group = page.locator('#cq-host [data-slot="group"]').last();
    await expect.poll(() =>
      group.evaluate((el) => getComputedStyle(el).display)
    ).toBe('grid');
    const boxes = await group.evaluate((el) => {
      const label = el.querySelector('[data-slot="label"]')!.getBoundingClientRect();
      const value = el.querySelector('[data-slot="content"]')!.getBoundingClientRect();
      return { labelY: label.top, valueY: value.top };
    });
    expect(Math.abs(boxes.labelY - boxes.valueY)).toBeLessThan(2);
  });

  test('Textarea uses native field-sizing unless rows are pinned', async ({ page }) => {
    const supports = await page.evaluate(() => CSS.supports('field-sizing: content'));
    test.skip(!supports, 'engine lacks field-sizing');
    const free = await page
      .getByLabel('Free textarea')
      .evaluate((el) => getComputedStyle(el).fieldSizing);
    const fixed = await page
      .getByLabel('Fixed rows')
      .evaluate((el) => getComputedStyle(el).fieldSizing);
    expect(free).toBe('content');
    expect(fixed).toBe('fixed');
  });

  test('overlay panels carry allow-discrete transitions and still open/close', async ({
    page,
  }) => {
    const trigger = page.getByRole('button', { name: 'Open overlay' });
    await trigger.click();
    const panelId = await trigger.getAttribute('aria-controls');
    const panel = page.locator(`#${panelId}`);
    await expect(panel).toBeVisible();

    const transition = await panel.evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        property: style.transitionProperty,
        behavior: style.transitionBehavior,
      };
    });
    expect(transition.property).toContain('display');
    expect(transition.property).toContain('overlay');
    expect(transition.behavior).toContain('allow-discrete');

    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });

  test('BackToTop reveals through CSS scroll-driven animation', async ({ page }) => {
    const supports = await page.evaluate(() =>
      CSS.supports('animation-timeline: scroll()')
    );
    test.skip(!supports, 'engine lacks scroll-driven animations');
    const button = page.locator('[data-slot="back-to-top"]');
    await expect(button).toHaveAttribute('data-scroll-driven', 'true');
    await expect
      .poll(() => button.evaluate((el) => getComputedStyle(el).opacity))
      .toBe('0');
    await page.evaluate(() => window.scrollTo(0, 600));
    await expect
      .poll(() => button.evaluate((el) => getComputedStyle(el).opacity))
      .toBe('1');
  });

  test('Tabs marks the active panel for View Transitions', async ({ page }) => {
    const tabs = page.locator('#tabs-section');
    await tabs.getByRole('tab', { name: 'Two' }).click();
    await expect(tabs.getByRole('tabpanel')).toHaveText('Panel two');
    const name = await tabs
      .getByRole('tabpanel')
      .evaluate((el) => getComputedStyle(el).viewTransitionName);
    expect(name).toBe('haze-tab-panel');
  });
});
