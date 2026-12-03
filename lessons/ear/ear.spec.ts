import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/ear';

test('parts: both framings show the 3D ear, and the eardrum has a real photo', async ({ page }) => {
  const log = await open(page, 'parts');
  for (const [name, view] of [['Close up', 'close'], ['In the head', 'head']] as const) {
    await page.getByRole('radio', { name }).click();
    await expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 40_000 }).toBeTruthy();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${shots}/parts-${view}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  }
  await page.getByRole('radio', { name: 'Close up' }).click();
  await page.locator('.names button', { hasText: 'Eardrum' }).click();
  await expect(page.locator('.glass')).toBeVisible();
  await settle(page);
  await page.screenshot({ path: `${shots}/parts-eardrum-lens.png` });
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('path: no sound without a tap, controls change the model, challenges can be done', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { tones: number };
    w.tones = 0;
    const start = OscillatorNode.prototype.start;
    OscillatorNode.prototype.start = function (when) { w.tones++; start.call(this, when); };
  });
  const log = await open(page, 'path');
  const tones = () => page.evaluate(() => (window as unknown as { tones: number }).tones);
  const canvas = page.locator('.stage canvas');
  const path = page.getByTestId('path');
  await expect.poll(() => canvas.getAttribute('data-station'), { timeout: 40_000 }).toBeTruthy();
  for (const [i, name] of ['Outer ear', 'Ear canal', 'Eardrum', 'Three tiny bones', 'Cochlea', 'Auditory nerve'].entries()) {
    await page.locator('.names button', { hasText: name }).click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${shots}/path-${i + 1}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  }
  await page.getByRole('radio', { name: '30,000 Hz' }).click();
  await expect(path).toHaveAttribute('data-heard', 'false');
  await expect(canvas).toHaveAttribute('data-station', 'none');
  await expect(page.getByRole('button', { name: 'Nothing to hear' })).toBeDisabled();
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${shots}/path-ultrasound.png` });
  await page.getByRole('radio', { name: '10 Hz', exact: true }).click();
  await page.getByRole('radio', { name: '200 Hz', exact: true }).click();
  await page.getByRole('button', { name: 'Loud', exact: true }).click();
  await page.getByRole('radio', { name: '2,000 Hz' }).click();
  await page.getByRole('button', { name: 'Empty space' }).click();
  await expect(path).toHaveAttribute('data-heard', 'false');
  const choices = page.locator('.choices button');
  await choices.filter({ hasText: 'Cochlea' }).click();
  await choices.filter({ hasText: 'Three tiny bones' }).click();
  await expect(page.locator('.mission')).toContainText('All done');
  await page.screenshot({ path: `${shots}/path-done.png` });
  expect(await tones()).toBe(0);
  await page.getByRole('button', { name: 'In air' }).click();
  await page.getByRole('button', { name: /Hear this tone/ }).click();
  expect(await tones()).toBe(1);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('path on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('every tab fits without scrolling', async ({ page }) => {
    await open(page, 'path');
    await page.waitForTimeout(2000);
    for (const part of ['Sound', 'Path', 'Tasks']) {
      await page.locator(`.parts button[data-part="${part}"]`).click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${shots}/phone-path-${part.toLowerCase()}.png` });
      expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), part).toBeLessThanOrEqual(1);
      expect.soft(await layoutProblems(page), part).toEqual([]);
    }
  });
});
