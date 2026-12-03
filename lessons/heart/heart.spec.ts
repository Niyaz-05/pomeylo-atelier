import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious } from '../../tests/e2e/helpers';

test('pumping: the real body beats, each step goes to its place, the challenge is checked', async ({ page }) => {
  const log = await open(page, 'pumping');
  const canvas = page.locator('.stage canvas');
  await expect.poll(() => canvas.getAttribute('data-view'), { timeout: 40_000 }).toBe('whole/all/-');
  await page.waitForTimeout(2500);
  await page.screenshot({ path: 'docs/screenshots/heart/pump-whole.png' });
  await expect(page.locator('.lens p')).toContainText('Tiny vessels');
  // The heart beats while playing and holds still when paused.
  const before = Number(await canvas.getAttribute('data-beat'));
  await page.waitForTimeout(700);
  expect(Number(await canvas.getAttribute('data-beat'))).toBeGreaterThan(before);
  await page.getByRole('button', { name: /Pause/ }).click();
  await page.waitForTimeout(200);
  const held = await canvas.getAttribute('data-beat');
  await page.waitForTimeout(500);
  expect(await canvas.getAttribute('data-beat')).toBe(held);
  await page.getByRole('button', { name: /Play/ }).click();
  const views = ['heart/all/right-atrium', 'heart/all/right-ventricle', 'whole/lungs/-', 'heart/all/left-atrium', 'heart/all/left-ventricle', 'whole/body/-'];
  await page.getByRole('button', { name: 'Go round step by step' }).click();
  for (const [i, view] of views.entries()) {
    await expect(canvas).toHaveAttribute('data-view', view);
    await page.waitForTimeout(1600);
    await page.screenshot({ path: `docs/screenshots/heart/pump-step-${i + 1}.png` });
    expect(await layoutProblems(page)).toEqual([]);
    await page.getByRole('button', { name: 'Next step' }).click();
  }
  await page.getByRole('button', { name: 'Stop' }).click();
  await page.getByRole('radio', { name: 'Heart close up' }).click();
  await page.waitForTimeout(1600);
  await page.screenshot({ path: 'docs/screenshots/heart/pump-close.png' });
  for (const place of ['Right atrium', 'Right ventricle', 'Lungs', 'Left atrium', 'Left ventricle', 'Body']) await page.locator('.choices button', { hasText: place }).click();
  await expect(page.locator('.mission')).toContainText('double circulation');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});
