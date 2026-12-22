import { expect, test, type Locator, type Page } from '@playwright/test';


const EPSILON = 0.5;

async function panelOf(trigger: Locator): Promise<Locator> {
  const id = await trigger.getAttribute('aria-controls');
  expect(id).toBeTruthy();
  return trigger.page().locator(`[id="${id}"]`);
}

type PanelKind = 'select' | 'combobox' | 'datepicker' | 'menu';

const KINDS: PanelKind[] = ['select', 'combobox', 'datepicker', 'menu'];

function triggerFor(page: Page, stage: 'Lower' | 'Bottom', kind: PanelKind) {
  if (kind === 'menu') {
    return page.getByRole('button', { name: `${stage} actions` });
  }
  const subject =
    kind === 'select' ? 'fruits' : kind === 'combobox' ? 'engine' : 'date';
  return page.getByRole('combobox', { name: `${stage} ${subject}` });
}

async function openPanel(
  page: Page,
  stage: 'Lower' | 'Bottom',
  kind: PanelKind
): Promise<{ trigger: Locator; panel: Locator }> {
  const trigger = triggerFor(page, stage, kind);
  const triggerBox = await trigger.boundingBox();
  const viewport = page.viewportSize()!;
  expect(
    triggerBox && triggerBox.y + triggerBox.height / 2 > viewport.height * 0.55,
    `${kind} (${stage} stage): trigger center at y ` +
      `${triggerBox ? fmt(triggerBox.y + triggerBox.height / 2) : 'n/a'} is not in ` +
      `the lower band of the ${viewport.width}×${viewport.height} viewport — fix the fixture spacers`
  ).toBeTruthy();
  await trigger.tap();
  await expect(trigger).toHaveAttribute('aria-expanded', 'true');
  const panel = await panelOf(trigger);
  await expect(panel).toBeVisible();
  return { trigger, panel };
}

function fmt(value: number): string {
  return value.toFixed(1);
}

type Box = { x: number; y: number; width: number; height: number };

function describeBox(box: Box): string {
  return (
    `${fmt(box.width)}×${fmt(box.height)} at x ${fmt(box.x)}→${fmt(box.x + box.width)}, ` +
    `y ${fmt(box.y)}→${fmt(box.y + box.height)}`
  );
}

async function clearance(
  page: Page,
  panel: Locator,
  pad = 0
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

async function expectPanelInsideViewport(
  page: Page,
  panel: Locator,
  label: string
): Promise<void> {
  await expect
    .poll(() => clearance(page, panel))
    .toBeGreaterThanOrEqual(-EPSILON);
  const box = (await panel.boundingBox())!;
  const viewport = page.viewportSize()!;
  const value = Math.min(
    box.x,
    box.y,
    viewport.width - (box.x + box.width),
    viewport.height - (box.y + box.height)
  );
  expect(
    value,
    `${label}: panel ${describeBox(box)} escapes the ${viewport.width}×${viewport.height} viewport ` +
      `(edges — left ${fmt(box.x)}, top ${fmt(box.y)}, right ${fmt(box.x + box.width)}, ` +
      `bottom ${fmt(box.y + box.height)}); containment contract with the default ` +
      `collisionPadding 0 (±${EPSILON}px subpixel slack)`
  ).toBeGreaterThanOrEqual(-EPSILON);
}

async function expectTriggerTappable(
  trigger: Locator,
  label: string
): Promise<void> {
  const hit = await trigger.evaluate((el) => {
    const box = el.getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const point = document.elementFromPoint(x, y);
    return {
      covered: !point || !el.contains(point),
      by: point
        ? `${point.tagName.toLowerCase()}${point.id ? `#${point.id}` : ''}`
        : 'nothing (outside the viewport)',
      at: `(${x.toFixed(1)}, ${y.toFixed(1)})`,
    };
  });
  expect(
    hit.covered,
    `${label}: the hit test at the trigger center ${hit.at} found ${hit.by} ` +
      `instead of the trigger — the panel must not overlap its own trigger`
  ).toBe(false);
}

const STAGES = [
  {
    stage: 'Lower' as const,
    label: 'lower band of the initial viewport',
    scrollToBottom: false,
  },
  {
    stage: 'Bottom' as const,
    label: 'bottom of the scrolled document',
    scrollToBottom: true,
  },
];

for (const { stage, label, scrollToBottom } of STAGES) {
  test.describe(`mobile overlay containment — ${label}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('/components/mobile-overlays');
      if (scrollToBottom) {
        await page.evaluate(() =>
          window.scrollTo(0, document.documentElement.scrollHeight)
        );
      }
    });

    for (const kind of KINDS) {
      test(`${kind} panel stays inside the viewport and keeps its trigger tappable`, async ({
        page,
      }) => {
        const { trigger, panel } = await openPanel(page, stage, kind);
        await expectPanelInsideViewport(page, panel, `${kind} (${stage} stage)`);
        await expectTriggerTappable(trigger, `${kind} (${stage} stage)`);
      });
    }
  });
}

test.describe('mobile overlay containment — scroll re-placement', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/components/mobile-overlays');
  });

  test('open menu tracks its trigger and stays inside while the page scrolls', async ({
    page,
  }) => {
    const { trigger, panel } = await openPanel(page, 'Lower', 'menu');
    await expectPanelInsideViewport(page, panel, 'menu (before scroll)');

    await page.evaluate(() => window.scrollBy(0, 260));
    await expectPanelInsideViewport(page, panel, 'menu (after scrollBy 260)');
    await expectTriggerTappable(trigger, 'menu (after scrollBy 260)');
  });
});
