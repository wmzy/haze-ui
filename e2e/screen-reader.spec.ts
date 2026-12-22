import { test as base, expect } from '@playwright/test';
import type { VoiceOverPlaywright } from '@guidepup/playwright';


const supported = process.platform === 'darwin';

async function loadVoiceOverTest() {
  const { voiceOverTest } = await import('@guidepup/playwright');
  return voiceOverTest;
}

const linuxStandIn = base.extend<{ voiceOver: VoiceOverPlaywright }>({
  voiceOver: async ({}, use) => {
    throw new Error('VoiceOver requires macOS');
  },
});

const test: typeof linuxStandIn = supported
  ? ((await loadVoiceOverTest()) as unknown as typeof linuxStandIn)
  : linuxStandIn;

test.skip(!supported, 'VoiceOver requires macOS');

test.use({
  headless: false,
  voiceOverStartOptions: { capture: true },
});

test.describe.configure({ mode: 'serial' });

async function expectAnnounced(
  voiceOver: VoiceOverPlaywright,
  phrase: string
): Promise<void> {
  await expect
    .poll(
      async () => (await voiceOver.spokenPhraseLog()).join('\n'),
      { timeout: 30_000 }
    )
    .toContain(phrase);
}

test.describe('VoiceOver smoke', () => {
  test.beforeEach(async ({ page, voiceOver }, testInfo) => {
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
    await voiceOver.navigateToWebContent();
  });

  test('opening the dialog announces its accessible name', async ({
    page,
    voiceOver,
  }) => {
    await voiceOver.act();
    const dialog = page.locator('dialog');
    await expect(dialog).toBeVisible();

    await expect
      .poll(() =>
        page.evaluate(
          () => document.activeElement?.closest('dialog') !== null
        )
      )
      .toBe(true);

    await voiceOver.next();
    await expectAnnounced(voiceOver, 'Confirm action');
  });

  test('ArrowDown in the open menu announces the focused menu item', async ({
    page,
    voiceOver,
  }) => {
    await voiceOver.next();
    await voiceOver.act();
    await expect(page.getByRole('menu')).toBeVisible();
    await voiceOver.clearSpokenPhraseLog();

    await voiceOver.press('ArrowDown');
    await expect
      .poll(() =>
        page.evaluate(
          () => document.activeElement?.getAttribute('role') === 'menuitem'
        )
      )
      .toBe(true);

    await expectAnnounced(voiceOver, 'Apple');
  });

  test('a polite success toast is announced', async ({
    page,
    voiceOver,
  }) => {
    await voiceOver.next();
    await voiceOver.next();
    await voiceOver.clearSpokenPhraseLog();
    await voiceOver.act();
    await expect(page.getByText('Saved successfully')).toBeVisible();

    await voiceOver.clearSpokenPhraseLog();
    await voiceOver.next();
    await expectAnnounced(voiceOver, 'Saved successfully');
  });
});
