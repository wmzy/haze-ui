import { expect, test } from '@playwright/test';


const PRIMARY_OVERRIDE = '#ff0000';
const LIGHT_HOVER_REFERENCE = 'oklch(from #ff0000 calc(l - 0.045) c h)';

const isResolved = (color: string) =>
  color !== '' && !color.includes('var(') && !color.includes('oklch(from');

test('overriding --haze-color-primary re-derives *-hover via CSS relative color', async ({
  page,
}) => {
  await page.goto('/');

  const themedRoot = page.locator('#root > div');
  await expect(themedRoot).toHaveCount(1);

  const computed = await themedRoot.evaluate(
    (root, {override, reference}) => {
      if (!getComputedStyle(root).getPropertyValue('--haze-color-primary')) {
        throw new Error(
          'themed root does not define --haze-color-primary; lightTheme not applied'
        );
      }

      const make = (name: string, background: string) => {
        const el = document.createElement('div');
        el.setAttribute('data-oklch-probe', name);
        el.style.width = '40px';
        el.style.height = '40px';
        el.style.background = background;
        return el;
      };

      const overrideHost = document.createElement('div');
      overrideHost.setAttribute('data-oklch-probe', 'host');
      overrideHost.className = root.className;
      overrideHost.style.setProperty('--haze-color-primary', override);
      const overridden = make('overridden', 'var(--haze-color-primary-hover)');
      const referenceEl = make('reference', reference);
      overrideHost.append(overridden, referenceEl);

      const defaultHover = make('default', 'var(--haze-color-primary-hover)');
      root.append(overrideHost, defaultHover);

      return {
        overridden: getComputedStyle(overridden).backgroundColor,
        reference: getComputedStyle(referenceEl).backgroundColor,
        defaultHover: getComputedStyle(defaultHover).backgroundColor,
      };
    },
    {override: PRIMARY_OVERRIDE, reference: LIGHT_HOVER_REFERENCE}
  );

  const notePath = (path: string) =>
    console.info(`[oklch-derivation] assertion path: ${path}`);

  try {
    if (
      isResolved(computed.overridden) &&
      isResolved(computed.reference) &&
      isResolved(computed.defaultHover)
    ) {
      notePath('computed-style');
      expect(computed.overridden).toBe(computed.reference);
      expect(computed.overridden).toBeTruthy();
      expect(computed.defaultHover).not.toBe(computed.overridden);
    } else {
      notePath('element-screenshot-bytes');
      const png = (name: string) =>
        page.locator(`[data-oklch-probe="${name}"]`).screenshot();
      const [overridden, reference, defaultHover] = await Promise.all([
        png('overridden'),
        png('reference'),
        png('default'),
      ]);
      expect(overridden.equals(reference)).toBe(true);
      expect(defaultHover.equals(overridden)).toBe(false);
    }
  } finally {
    await page.evaluate(() => {
      document
        .querySelectorAll('[data-oklch-probe]')
        .forEach((el) => el.remove());
    });
  }
});
