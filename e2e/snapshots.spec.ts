import { expect, test, type Page } from '@playwright/test';

import { waitForOpenAnimationToSettle } from './animation';


const STATIC_SECTIONS = [
  'button',
  'input',
  'textarea',
  'select',
  'checkbox',
  'radio',
  'switch',
  'badge',
  'avatar',
  'tag',
  'tabs',
  'table',
  'pagination',
  'card',
  'spinner',
  'progress',
  'skeleton',
  'chatmessage',
  'markdown',
  'buttonmatrix',
  'selectmultiple',
  'slider',
  'descriptions',
  'jsonview',
  'sources',
  'filepreview',
  'masonry',
  'signature',
  'darkfields',
] as const;

test.describe('visual baselines — static components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/snapshots');
  });

  for (const name of STATIC_SECTIONS) {
    test(`${name} baseline frame`, async ({ page }) => {
      const section = page.locator(`[data-snap="${name}"]`);
      await expect(section).toBeVisible();
      await expect(section).toHaveScreenshot(`${name}.png`);
    });
  }

  test('inlinecompletion baseline frame (focused, ghost visible)', async ({
    page,
  }) => {
    const section = page.locator('[data-snap="inlinecompletion"]');
    await section.getByRole('textbox').click();
    await expect(section).toHaveScreenshot('inlinecompletion.png');
  });

  test('accordion baseline frame (first item open)', async ({ page }) => {
    const section = page.locator('[data-snap="accordion"]');
    await section.locator('details').first().locator('summary').click();
    await expect(section.locator('details').first()).toHaveAttribute(
      'open',
      ''
    );
    await expect(section).toHaveScreenshot('accordion.png');
  });

  test('datatable baseline frame (fixed columns, scrolled to midpoint)', async ({
    page,
  }) => {
    const section = page.locator('[data-snap="datatable"]');
    await expect(section).toBeVisible();
    const scrolled = await section.evaluate((root) => {
      const scroller = Array.from(
        root.querySelectorAll<HTMLElement>('*')
      ).find((el) => el.scrollWidth > el.clientWidth + 1);
      if (!scroller) return -1;
      scroller.scrollLeft = Math.round(
        (scroller.scrollWidth - scroller.clientWidth) / 2
      );
      return scroller.scrollLeft;
    });
    expect(scrolled).toBeGreaterThan(0);
    await expect(section).toHaveScreenshot('datatable-fixed.png');
  });
});

const WAVE5_SECTIONS = [
  'buttongroup',
  'inputgroup',
  'meter',
  'copybutton',
  'snippet',
  'heatmap',
  'timegrid',
  'navigationmenu',
  'accordioncontrolled',
  'accordiondark',
] as const;

test.describe('visual baselines — wave5 components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/snapshots-wave5');
  });

  for (const name of WAVE5_SECTIONS) {
    test(`${name} baseline frame`, async ({ page }) => {
      const section = page.locator(`[data-snap="${name}"]`);
      await expect(section).toBeVisible();
      await expect(section).toHaveScreenshot(`${name}.png`);
    });
  }

  test('navigationmenu open panel (bar + mega panel)', async ({ page }) => {
    const section = page.locator('[data-snap="navigationmenu"]');
    await section.scrollIntoViewIfNeeded();
    const trigger = page.getByRole('button', { name: 'Components' });
    await trigger.hover();
    const panelId = await trigger.getAttribute('aria-controls');
    const panel = page.locator(`[id="${panelId}"]`);
    await expect(panel).toBeVisible();
    await waitForOpenAnimationToSettle(panel);
    await expect(page).toHaveScreenshot('navigationmenu-open.png');
  });
});

const WAVE6_SECTIONS = ['datatableinteractive', 'chatlong', 'workbench'] as const;

test.describe('visual baselines — wave6 components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/snapshots-wave6');
  });

  for (const name of WAVE6_SECTIONS) {
    test(`${name} baseline frame`, async ({ page }) => {
      const section = page.locator(`[data-snap="${name}"]`);
      await expect(section).toBeVisible();
      await expect(section).toHaveScreenshot(`${name}.png`);
    });
  }

  test('datatable interactive state after sorting and density mode', async ({
    page,
  }) => {
    const section = page.locator('[data-snap="datatableinteractive"]');
    await section.getByRole('button', { name: 'Score' }).click();
    await expect(
      section.getByRole('columnheader', { name: 'Score' })
    ).toHaveAttribute('aria-sort', 'descending');
    await expect(section).toHaveScreenshot('datatable-interactive-sorted.png');
  });

  test('datatable selection frame (sticky header, fixed columns, scrolled)', async ({
    page,
  }) => {
    const section = page.locator('[data-snap="datatablesel"]');
    await expect(section).toBeVisible();
    const scrolled = await section.evaluate((root) => {
      const scroller = Array.from(
        root.querySelectorAll<HTMLElement>('*')
      ).find((el) => el.scrollWidth > el.clientWidth + 1);
      if (!scroller) return { x: -1, y: -1 };
      scroller.scrollLeft = Math.round(
        (scroller.scrollWidth - scroller.clientWidth) / 2
      );
      scroller.scrollTop = 72;
      return { x: scroller.scrollLeft, y: scroller.scrollTop };
    });
    expect(scrolled.x).toBeGreaterThan(0);
    expect(scrolled.y).toBeGreaterThan(0);
    await expect(section).toHaveScreenshot('datatable-selection.png');
  });

  test('datepicker open panel (September 2026 calendar)', async ({ page }) => {
    const section = page.locator('[data-snap="datepickeropen"]');
    const input = section.locator('input');
    await input.click();
    const panel = section.locator('[popover]');
    await expect(panel).toBeVisible();
    await expect(
      panel.getByRole('grid', { name: /September 2026/ })
    ).toBeVisible();
    await waitForOpenAnimationToSettle(panel);
    await expect(panel).toHaveScreenshot('datepicker-open.png');
  });
});

async function makeRtl(page: Page) {
  await page.addInitScript(() => {
    const apply = () => {
      document.documentElement.dir = 'rtl';
    };
    if (document.querySelector('html')) {
      apply();
    } else {
      document.addEventListener('readystatechange', apply, { once: true });
    }
  });
}

test.describe('visual baselines — rtl mirrors', () => {
  test.beforeEach(async ({ page }) => {
    await makeRtl(page);
    await page.goto('/snapshots');
  });

  test('pagination rtl mirror (nav order + arrows flipped)', async ({
    page,
  }) => {
    const section = page.locator('[data-snap="pagination"]');
    await expect(section).toBeVisible();
    await expect(section).toHaveScreenshot('pagination-rtl.png');
  });

  test('select multiple trigger rtl mirror (chips + caret flipped)', async ({
    page,
  }) => {
    const section = page.locator('[data-snap="selectmultiple"]');
    await expect(section).toBeVisible();
    await expect(section).toHaveScreenshot('select-multiple-rtl.png');
  });
});

test.describe('visual baselines — overlay components', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/snapshots-overlays');
  });

  test('tooltip bubble', async ({ page }) => {
    await page.getByRole('button', { name: 'Hover for help' }).hover();
    const bubble = page.getByRole('tooltip');
    await expect(bubble).toBeVisible();
    await waitForOpenAnimationToSettle(bubble);
    await expect(bubble).toHaveScreenshot('tooltip-open.png');
  });

  test('popover panel', async ({ page }) => {
    const trigger = page.getByText('Open popover');
    await trigger.click();
    const panelId = await trigger.getAttribute('aria-controls');
    const panel = page.locator(`[id="${panelId}"]`);
    await expect(panel).toBeVisible();
    await waitForOpenAnimationToSettle(panel);
    await expect(panel).toHaveScreenshot('popover-open.png');
  });

  test('dropdown menu panel', async ({ page }) => {
    await page.getByRole('button', { name: 'Actions' }).click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await waitForOpenAnimationToSettle(menu);
    await expect(menu).toHaveScreenshot('dropdown-menu-open.png');
  });

  test('combobox open (focused input + listbox)', async ({ page }) => {
    const input = page.getByRole('combobox', { name: 'Pick a fruit' });
    await input.click();
    const panelId = await input.getAttribute('aria-controls');
    const listbox = page.locator(`[id="${panelId}"]`);
    await expect(listbox).toBeVisible();
    const inputBox = await input.boundingBox();
    const listboxBox = await listbox.boundingBox();
    expect(Math.abs(listboxBox!.width - inputBox!.width)).toBeLessThanOrEqual(1);
    await waitForOpenAnimationToSettle(listbox);
    await expect(listbox).toHaveScreenshot('combobox-listbox-open.png');
    await expect(input).toHaveScreenshot('combobox-input-focused.png');
  });

  test('dialog', async ({ page }) => {
    await page.locator('#dialog-opener').click();
    const dialog = page.getByRole('dialog', { name: 'Confirm action' });
    await expect(dialog).toBeVisible();
    await waitForOpenAnimationToSettle(dialog);
    await expect(dialog).toHaveScreenshot('dialog-open.png');
  });

  test('dialog (dark theme)', async ({ page }) => {
    await page.locator('#dark-dialog-opener').click();
    const dialog = page.getByRole('dialog', { name: 'Confirm deletion' });
    await expect(dialog).toBeVisible();
    await waitForOpenAnimationToSettle(dialog);
    await expect(dialog).toHaveScreenshot('dialog-open-dark.png');
  });

  test('image preview (fullscreen toolbar + dimmed backdrop)', async ({
    page,
  }) => {
    await page.locator('[data-snap="imagepreview"] img').first().click();
    const overlay = page.getByRole('dialog', { name: 'Fixture artwork' });
    await expect(overlay).toBeVisible();
    await expect
      .poll(() =>
        overlay
          .locator('img')
          .evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0
          )
      )
      .toBe(true);
    await waitForOpenAnimationToSettle(overlay);
    await expect(overlay).toHaveScreenshot('image-preview-open.png');
  });

  test('dropdown menu with submenu expanded', async ({ page }) => {
    await page.getByRole('button', { name: 'File' }).click();
    const menu = page.getByRole('menu');
    await expect(menu).toBeVisible();
    await waitForOpenAnimationToSettle(menu);
    const share = page.getByRole('menuitem', { name: 'Share' });
    await share.click();
    const submenuId = await share.getAttribute('aria-owns');
    const submenu = page.locator(`[id="${submenuId}"]`);
    await expect(submenu).toBeVisible();
    await waitForOpenAnimationToSettle(submenu);
    await expect(page).toHaveScreenshot('dropdown-submenu-open.png');
  });

  test('select multiple open (trigger + checked listbox)', async ({
    page,
  }) => {
    const trigger = page.getByRole('combobox', { name: 'Overlay fruits' });
    await trigger.click();
    const panelId = await trigger.getAttribute('aria-controls');
    const listbox = page.locator(`[id="${panelId}"]`);
    await expect(listbox).toBeVisible();
    await waitForOpenAnimationToSettle(listbox);
    await expect(listbox).toHaveScreenshot('select-multiple-open.png');
  });

  test('toast', async ({ page }) => {
    await page.locator('#toast-opener').click();
    const toast = page.getByRole('status');
    await expect(toast).toBeVisible();
    await waitForOpenAnimationToSettle(toast);
    await expect(toast).toHaveScreenshot('toast-open.png');
  });
});
