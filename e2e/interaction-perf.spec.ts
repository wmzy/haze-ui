import { expect, test } from '@playwright/test';

test.describe('interaction performance budget', () => {
  test('typing into a form control stays under a long-task budget', async ({
    page,
  }) => {
    await page.goto('/future.html');
    await page.evaluate(() => {
      const scope = window as Window & { __longTasks?: number[] };
      scope.__longTasks = [];
      if (typeof PerformanceObserver !== 'function') return;
      try {
        const observer = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            scope.__longTasks!.push(entry.duration);
          }
        });
        observer.observe({ type: 'longtask', buffered: true });
      } catch {
        // engine lacks longtask observation; the budget assertion degrades
        // to the user-visible value check below.
      }
    });

    const input = page.getByLabel('Free textarea');
    await input.click();
    await page.keyboard.type('streaming input '.repeat(20), { delay: 0 });
    await expect(input).toHaveValue('streaming input '.repeat(20));

    const longTasks = await page.evaluate(
      () => (window as Window & { __longTasks?: number[] }).__longTasks ?? []
    );
    if (longTasks.length > 0) {
      expect(Math.max(...longTasks)).toBeLessThan(500);
    }
  });
});
