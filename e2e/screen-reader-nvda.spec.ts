import { test as base, expect } from '@playwright/test';
import type { NVDAPlaywright } from '@guidepup/playwright';


const supported = process.platform === 'win32';

async function loadNvdaTest() {
  const { nvdaTest } = await import('@guidepup/playwright');
  return nvdaTest;
}

const unsupportedStandIn = base.extend<{ nvda: NVDAPlaywright }>({
  nvda: async ({}, use) => {
    throw new Error('NVDA requires Windows');
  },
});

const test: typeof unsupportedStandIn = supported
  ? ((await loadNvdaTest()) as unknown as typeof unsupportedStandIn)
  : unsupportedStandIn;

test.skip(!supported, 'NVDA requires Windows');

test.use({
  headless: false,
  nvdaStartOptions: { capture: true },
});

test.describe.configure({ mode: 'serial' });

test.afterEach(async ({ nvda }, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus) return;
  const [spoken, items] = await Promise.all([
    nvda.spokenPhraseLog(),
    nvda.itemTextLog(),
  ]);
  console.log(
    `NVDA spoken: ${spoken.join(' | ')}\nNVDA items: ${items.join(' | ')}`
  );
});

async function expectAnnounced(
  nvda: NVDAPlaywright,
  phrase: string
): Promise<void> {
  await expect
    .poll(
      async () => (await nvda.spokenPhraseLog()).join('\n'),
      { timeout: 30_000 }
    )
    .toContain(phrase);
}

test.describe('NVDA smoke', () => {
  test.beforeEach(async ({ page, nvda }, testInfo) => {
    test.setTimeout(180_000);
    const consoleErrors: string[] = [];
    page.on('pageerror', (error) => {
      consoleErrors.push(`pageerror: ${error.message}`);
    });
    page.on('console', (message) => {
      if (message.type() === 'error') {
        consoleErrors.push(`console: ${message.text()}`);
      }
    });
    await page.goto('/components/screen-reader');
    if ((await page.locator('#dialog-opener').count()) === 0) {
      await page.reload();
    }
    try {
      await page
        .locator('#dialog-opener')
        .waitFor({ state: 'attached', timeout: 30_000 });
    } catch (error) {
      const html = await page.content();
      throw new Error(
        `screen-reader harness never rendered (blank root?). ` +
          `console: ${consoleErrors.join(' | ') || 'none'}\n` +
          `html: ${html.slice(0, 2000)}\n` +
          `${testInfo.title}: ${
            error instanceof Error ? error.message : String(error)
          }`
      );
    }
    await nvda.navigateToWebContent();
  });

  test('opening the dialog announces its accessible name', async ({
    page,
    nvda,
  }) => {
    await nvda.act();
    const dialog = page.locator('dialog');
    await expect(dialog).toBeVisible();

    await expect
      .poll(() =>
        page.evaluate(
          () => document.activeElement?.closest('dialog') !== null
        )
      )
      .toBe(true);

    await nvda.next();
    await expectAnnounced(nvda, 'Confirm action');
  });

  test('ArrowDown in the open menu announces the focused menu item', async ({
    page,
    nvda,
  }) => {
    await nvda.next();
    await nvda.act();
    await expect(page.getByRole('menu')).toBeVisible();
    // Enter opens the menu but leaves NVDA in browse mode, which would consume
    // ArrowDown itself; focus mode hands the key to the page.
    await nvda.perform(nvda.keyboardCommands.toggleBetweenBrowseAndFocusMode);
    await nvda.clearSpokenPhraseLog();

    await nvda.press('ArrowDown');
    await expect
      .poll(() =>
        page.evaluate(
          () => document.activeElement?.getAttribute('role') === 'menuitem'
        )
      )
      .toBe(true);

    await expectAnnounced(nvda, 'Apple');
  });

  test('a polite success toast is announced', async ({
    page,
    nvda,
  }) => {
    await nvda.next();
    await nvda.next();
    await nvda.clearSpokenPhraseLog();
    await nvda.act();
    await expect(page.getByText('Saved successfully')).toBeVisible();

    await nvda.clearSpokenPhraseLog();
    await nvda.next();
    await expectAnnounced(nvda, 'Saved successfully');
  });
});
