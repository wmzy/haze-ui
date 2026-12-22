import { expect, test } from '@playwright/test';


type Metrics = {
  probeFontSize: number;
  probePaddingTop: number;
  probeRadius: number;
  buttonFontSize: number;
  buttonPaddingTop: number;
  buttonPaddingLeft: number;
  islandGap: number;
};

const metricsOf = async (
  page: import('@playwright/test').Page,
  region: 'baseline' | 'rem'
): Promise<Metrics> =>
  page.locator(`[data-zoom-region="${region}"]`).evaluate((root) => {
    const probe = root.querySelector<HTMLElement>('[data-slot="zoom-probe"]')!;
    const button = root.querySelector<HTMLButtonElement>('button')!;
    const probeStyle = getComputedStyle(probe);
    const buttonStyle = getComputedStyle(button);
    return {
      probeFontSize: parseFloat(probeStyle.fontSize),
      probePaddingTop: parseFloat(probeStyle.paddingTop),
      probeRadius: parseFloat(probeStyle.borderRadius),
      buttonFontSize: parseFloat(buttonStyle.fontSize),
      buttonPaddingTop: parseFloat(buttonStyle.paddingTop),
      buttonPaddingLeft: parseFloat(buttonStyle.paddingLeft),
      islandGap: parseFloat(getComputedStyle(root).columnGap),
    };
  });

const AT_16PX_ROOT: Metrics = {
  probeFontSize: 16,
  probePaddingTop: 16,
  probeRadius: 8,
  buttonFontSize: 14,
  buttonPaddingTop: 8,
  buttonPaddingLeft: 16,
  islandGap: 12,
};

const AT_32PX_ROOT: Metrics = Object.fromEntries(
  Object.entries(AT_16PX_ROOT).map(([key, value]) => [key, value * 2])
) as Metrics;

test.describe('remScale — WCAG 1.4.4 text zoom', () => {
  test('200% root font size doubles rem-island metrics and leaves the px baseline fixed', async ({
    page,
  }) => {
    await page.goto('/zoom.html');
    await expect(page.locator('[data-zoom-region="baseline"]')).toBeVisible();
    await expect(page.locator('[data-zoom-region="rem"]')).toBeVisible();

    expect(await metricsOf(page, 'baseline')).toEqual(AT_16PX_ROOT);
    expect(await metricsOf(page, 'rem')).toEqual(AT_16PX_ROOT);

    await page.evaluate(() => {
      document.documentElement.style.fontSize = '32px';
    });
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)
    ).toBe('32px');

    expect(await metricsOf(page, 'baseline')).toEqual(AT_16PX_ROOT);

    expect(await metricsOf(page, 'rem')).toEqual(AT_32PX_ROOT);
  });
});
