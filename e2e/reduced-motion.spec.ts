import { expect, test, type Locator, type Page } from '@playwright/test';


function seconds(computed: string): number[] {
  return computed.split(',').map((entry) => parseFloat(entry));
}

async function gotoAt(
  page: Page,
  reducedMotion: 'reduce' | 'no-preference'
): Promise<void> {
  await page.emulateMedia({ reducedMotion });
  await page.goto('/reduced-motion.html');
}

async function durationTokens(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const style = getComputedStyle(document.querySelector('#root > div')!);
    return [
      style.getPropertyValue('--haze-duration-fast'),
      style.getPropertyValue('--haze-duration-normal'),
      style.getPropertyValue('--haze-duration-slow'),
    ];
  });
}

async function openPopoverPanel(page: Page): Promise<Locator> {
  const trigger = page.getByText('Open popover');
  await trigger.click();
  const panelId = await trigger.getAttribute('aria-controls');
  const panel = page.locator(`[id="${panelId}"]`);
  await expect(panel).toBeVisible();
  return panel;
}

async function openDialog(page: Page): Promise<Locator> {
  await page.click('#dialog-opener');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  return dialog;
}

test.describe('prefers-reduced-motion', () => {
  test('collapses every --haze-duration-* token to 0ms under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    expect(await durationTokens(page)).toEqual(['0ms', '0ms', '0ms']);
  });

  test('keeps full token values without reduce', async ({ page }) => {
    await gotoAt(page, 'no-preference');
    expect(await durationTokens(page)).toEqual(['120ms', '200ms', '300ms']);
  });

  test('token override responds to a live preference change', async ({
    page,
  }) => {
    await gotoAt(page, 'no-preference');
    expect(await durationTokens(page)).toEqual(['120ms', '200ms', '300ms']);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    expect(await durationTokens(page)).toEqual(['0ms', '0ms', '0ms']);
  });

  test('button hover transitions resolve to 0s under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    const computed = await page
      .getByRole('button', { name: 'Solid action' })
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(seconds(computed).every((s) => s === 0)).toBe(true);
  });

  test('button hover transitions stay animated without reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'no-preference');
    const computed = await page
      .getByRole('button', { name: 'Solid action' })
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(seconds(computed).every((s) => s > 0)).toBe(true);
  });

  test('switch state transitions resolve to 0s under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    const computed = await page
      .getByRole('switch', { name: 'Motion switch' })
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(seconds(computed).every((s) => s === 0)).toBe(true);
  });

  test('switch state transitions stay animated without reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'no-preference');
    const computed = await page
      .getByRole('switch', { name: 'Motion switch' })
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(seconds(computed).every((s) => s > 0)).toBe(true);
  });

  test('popover enter animation resolves to 0s under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    const panel = await openPopoverPanel(page);
    expect(
      await panel.evaluate((el) => getComputedStyle(el).animationDuration)
    ).toBe('0s');
  });

  test('popover enter animation runs at the fast duration without reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'no-preference');
    const panel = await openPopoverPanel(page);
    expect(
      await panel.evaluate((el) => getComputedStyle(el).animationDuration)
    ).toBe('0.12s');
  });

  test('dialog enter animation resolves to 0s under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    const dialog = await openDialog(page);
    expect(
      await dialog.evaluate((el) => getComputedStyle(el).animationDuration)
    ).toBe('0s');
  });

  test('dialog enter animation runs at the normal duration without reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'no-preference');
    const dialog = await openDialog(page);
    expect(
      await dialog.evaluate((el) => getComputedStyle(el).animationDuration)
    ).toBe('0.2s');
  });

  test('spinner loop collapses to one instant iteration under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    const computed = await page
      .locator('#spinner-demo [role="status"]')
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          duration: style.animationDuration,
          iterations: style.animationIterationCount,
        };
      });
    expect(parseFloat(computed.duration)).toBeLessThan(0.001);
    expect(computed.iterations).toBe('1');
  });

  test('spinner loop keeps its full cycle without reduce', async ({ page }) => {
    await gotoAt(page, 'no-preference');
    const computed = await page
      .locator('#spinner-demo [role="status"]')
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          duration: style.animationDuration,
          iterations: style.animationIterationCount,
        };
      });
    expect(computed.duration).toBe('0.8s');
    expect(computed.iterations).toBe('infinite');
  });

  test('skeleton shimmer collapses to one instant iteration under reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'reduce');
    const computed = await page
      .locator('#skeleton-demo span')
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          duration: style.animationDuration,
          iterations: style.animationIterationCount,
        };
      });
    expect(parseFloat(computed.duration)).toBeLessThan(0.001);
    expect(computed.iterations).toBe('1');
  });

  test('skeleton shimmer keeps its full cycle without reduce', async ({
    page,
  }) => {
    await gotoAt(page, 'no-preference');
    const computed = await page
      .locator('#skeleton-demo span')
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return {
          duration: style.animationDuration,
          iterations: style.animationIterationCount,
        };
      });
    expect(computed.duration).toBe('1.5s');
    expect(computed.iterations).toBe('infinite');
  });
});


async function installVtSpy(page: Page): Promise<void> {
  await page.evaluate(() => {
    const scope = window as typeof window & { __vtCalls: number };
    scope.__vtCalls = 0;
    const original = document.startViewTransition;
    if (typeof original !== 'function') return;
    document.startViewTransition = ((callback: () => void) => {
      scope.__vtCalls += 1;
      return original.call(document, callback);
    }) as typeof document.startViewTransition;
  });
}

function vtCallCount(page: Page): Promise<number> {
  return page.evaluate(
    () => (window as typeof window & { __vtCalls?: number }).__vtCalls ?? 0
  );
}

test.describe('modal view transitions', () => {
  test('reduced motion skips startViewTransition and the dialog still toggles', async ({
    page,
  }) => {
    test.skip(
      !(await page.evaluate(
        () => typeof document.startViewTransition === 'function'
      )),
      'engine lacks the View Transitions API'
    );
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/reduced-motion.html');
    await installVtSpy(page);

    const dialog = page.locator('#vt-dialog-demo dialog');
    await expect(dialog).toBeHidden();
    await page.locator('#vt-dialog-opener').click();
    await expect(dialog).toBeVisible();
    expect(await vtCallCount(page)).toBe(0);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(await vtCallCount(page)).toBe(0);
  });

  test('normal motion runs the open and close flips through startViewTransition', async ({
    page,
  }) => {
    test.skip(
      !(await page.evaluate(
        () => typeof document.startViewTransition === 'function'
      )),
      'engine lacks the View Transitions API'
    );
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/reduced-motion.html');
    await installVtSpy(page);

    const dialog = page.locator('#vt-dialog-demo dialog');
    await page.locator('#vt-dialog-opener').click();
    await expect(dialog).toBeVisible();
    expect(await vtCallCount(page)).toBe(1);

    await expect
      .poll(() =>
        dialog.evaluate((el) => {
          if (el.dataset.state === 'closed') return false;
          return el.getAnimations({ subtree: true }).length === 0;
        })
      )
      .toBe(true);

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    expect(await vtCallCount(page)).toBe(2);
  });
});
