import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/skeleton';

test('joints: only the allowed movements move bones, and the challenges can be done', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const log = await open(page, 'joints');
  const canvas = page.locator('.stage canvas');
  await expect.poll(() => canvas.getAttribute('data-joint'), { timeout: 40_000 }).toBe('elbow');
  const motions = ['Swing front and back', 'Swing out sideways', 'Turn round'];
  const allowed: Record<string, boolean[]> = {
    Elbow: [true, false, false], Knee: [true, false, false], Shoulder: [true, true, true], Hip: [true, true, true], Neck: [false, false, true], Skull: [false, false, false],
  };
  for (const [name, can] of Object.entries(allowed)) {
    await page.getByRole('radio', { name, exact: true }).click();
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${shots}/joint-${name.toLowerCase()}-rest.png` });
    for (const [i, motion] of motions.entries()) {
      await page.getByRole('button', { name: motion }).click();
      await expect(page.getByTestId('result')).toHaveAttribute('data-allowed', String(can[i]));
      await page.waitForTimeout(600);
      const moved = Number(await canvas.getAttribute('data-moved'));
      if (can[i]) { expect(moved, `${name} ${motion}`).toBeGreaterThan(5); await page.screenshot({ path: `${shots}/joint-${name.toLowerCase()}-${i + 1}.png` }); }
      else expect(moved, `${name} ${motion}`).toBe(0);
      expect(await layoutProblems(page)).toEqual([]);
    }
  }
  await expect(page.locator('.mission')).toContainText('All done');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('joints on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('every tab fits without scrolling', async ({ page }) => {
    await open(page, 'joints');
    await page.waitForTimeout(2500);
    for (const name of ['Shoulder', 'Elbow']) {
      await page.getByRole('radio', { name, exact: true }).click();
      await page.locator('.parts button[data-part="Move"]').click();
      await page.getByRole('button', { name: 'Turn round' }).click();
      for (const part of ['Move', 'About', 'Tasks']) {
        await page.locator(`.parts button[data-part="${part}"]`).click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: `${shots}/phone-joints-${name.toLowerCase()}-${part.toLowerCase()}.png` });
        expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), part).toBeLessThanOrEqual(1);
        expect.soft(await layoutProblems(page), part).toEqual([]);
      }
    }
  });
});
