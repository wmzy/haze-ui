import { expect, test } from '@playwright/test';


const MIN_TARGET = 24;

const TARGET_SIZE_WHITELIST: { selector: string; reason: string }[] = [];

const INTERACTIVE_SELECTOR = [
  'button',
  'a',
  'input',
  'select',
  "[role='button']",
  "[role='switch']",
  "[role='tab']",
  "[role='menuitem']",
  "[role='option']",
  "[role='checkbox']",
  "[role='radio']",
  "[role='treeitem']",
].join(', ');

async function gotoAuditPage(page: import('@playwright/test').Page) {
  await page.goto('/components/wcag22');
  await expect(page.getByTestId('case-command')).toBeVisible();
}

test.describe('WCAG 2.5.8 target size (minimum)', () => {
  test.beforeEach(async ({ page }) => {
    await gotoAuditPage(page);
  });

  test('every interactive element presents a ≥24×24 target box', async ({ page }) => {
    const violations = await page.evaluate(
      ({ selector, whitelist, min }) => {
        const exempt = (el: Element) =>
          whitelist.some((entry) => el.matches(entry.selector));
        const describe = (el: Element) => {
          const own = [
            el.tagName.toLowerCase(),
            el.getAttribute('role'),
            el.getAttribute('data-slot'),
            el.getAttribute('aria-label'),
          ].filter(Boolean);
          const text = (el.textContent ?? '').trim().slice(0, 24);
          return `${own.join('|')}${text ? ` "${text}"` : ''}`;
        };
        const found: {
          selector: string;
          size: string;
          width: number;
          height: number;
        }[] = [];
        for (const el of Array.from(document.querySelectorAll(selector))) {
          if (!(el instanceof HTMLElement)) continue;
          if (el.offsetParent === null && el.getClientRects().length === 0)
            continue;
          if (el.matches(':disabled, [aria-disabled="true"]')) continue;
          if (exempt(el)) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width >= min && rect.height >= min) continue;
          found.push({
            selector: describe(el),
            size: `${Math.round(rect.width)}×${Math.round(rect.height)}`,
            width: Math.round(rect.width * 100) / 100,
            height: Math.round(rect.height * 100) / 100,
          });
        }
        return found;
      },
      {
        selector: INTERACTIVE_SELECTOR,
        whitelist: TARGET_SIZE_WHITELIST,
        min: MIN_TARGET,
      }
    );
    expect(
      violations,
      `SC 2.5.8 — under-sized targets (w×h): ${violations
        .map((v) => `${v.selector} [${v.size}]`)
        .join('; ')}`
    ).toEqual([]);
  });
});

test.describe('WCAG 2.4.11 focus appearance', () => {
  test.beforeEach(async ({ page }) => {
    await gotoAuditPage(page);
  });

  test('every Tab stop paints a ≥2px outline or a box-shadow ring', async ({ page }) => {
    await page.evaluate((selector) => {
      for (const el of Array.from(document.querySelectorAll(selector))) {
        if (!(el instanceof HTMLElement)) continue;
        el.dataset.restingRing = getComputedStyle(el).boxShadow;
        const isRange =
          el instanceof HTMLInputElement && el.type === 'range';
        el.dataset.restingThumb = isRange
          ? getComputedStyle(el, '::-webkit-slider-thumb').boxShadow
          : '';
      }
    }, INTERACTIVE_SELECTOR);
    const stops: string[] = [];
    for (let i = 0; i < 120; i += 1) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate((visited: number) => {
        const el = document.activeElement;
        if (!el || el === document.body) return null;
        if (!(el instanceof HTMLElement)) return null;
        if (el.dataset.focusWalkVisited !== undefined)
          return { repeat: true, selector: el.dataset.focusWalkVisited };
        const own = [
          el.tagName.toLowerCase(),
          el.getAttribute('role'),
          el.getAttribute('data-slot'),
          el.getAttribute('aria-label'),
        ].filter(Boolean);
        const selector = own.join('|');
        el.dataset.focusWalkVisited = `${visited}:${selector}`;
        return { repeat: false, selector };
      }, stops.length);
      if (stop === null) continue;
      if (stop.repeat) break;
      stops.push(stop.selector);

      await expect
        .poll(
          async () => {
            const info = await page.evaluate(() => {
              const el = document.activeElement;
              if (!(el instanceof HTMLElement))
                return {
                  outline: 0,
                  ring: 'none',
                  thumb: 'none',
                  restingRing: 'none',
                  restingThumb: '',
                };
              const cs = getComputedStyle(el);
              const isRange =
                el instanceof HTMLInputElement && el.type === 'range';
              const thumb = isRange
                ? getComputedStyle(el, '::-webkit-slider-thumb')
                : null;
              return {
                outline: parseFloat(cs.outlineWidth) || 0,
                ring: cs.boxShadow,
                thumb: thumb ? thumb.boxShadow : 'none',
                restingRing: el.dataset.restingRing ?? 'none',
                restingThumb: el.dataset.restingThumb ?? '',
              };
            });
            return (
              info.outline >= 2 ||
              (info.ring !== 'none' && info.ring !== info.restingRing) ||
              (info.thumb !== 'none' && info.thumb !== info.restingThumb)
            );
          },
          {
            timeout: 3_000,
            message: `SC 2.4.11 — no focus indicator on ${stop.selector}`,
          }
        )
        .toBe(true);
    }
    expect(stops.length, `visited: ${stops.join(' → ')}`).toBeGreaterThan(10);
  });
});
