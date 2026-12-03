import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shot = async (page: Page, name: string) => {
  await settle(page);
  await page.screenshot({ path: `docs/screenshots/neuron/${name}.png` });
  expect(await layoutProblems(page), name).toEqual([]);
};
const ready = (page: Page) => expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 90_000 }).toBeTruthy();

test('reflex: each blocked place gives its own result, and the challenges are checked', async ({ page }) => {
  const log = await open(page, 'reflex');
  const canvas = page.locator('.stage canvas');
  const result = page.getByTestId('reflex');
  await expect.poll(() => canvas.getAttribute('data-angle'), { timeout: 90_000 }).toBe('0.55');
  await shot(page, 'try-ready');
  await page.getByRole('button', { name: 'The arm moves' }).click();
  for (const [name, file, pulled, felt] of [
    ['Nothing', 'none', 'true', 'true'], ['Path to brain', 'up', 'true', 'false'], ['Nerve to muscle', 'motor', 'false', 'true'], ['Nerve from finger', 'sensory', 'false', 'false'],
  ] as const) {
    await page.getByRole('radio', { name }).click();
    await page.getByRole('button', { name: /Touch the flame/ }).click();
    if (file === 'none') { await page.waitForTimeout(1100); await page.screenshot({ path: 'docs/screenshots/neuron/try-running.png' }); }
    await expect(result).toHaveAttribute('data-done', 'true', { timeout: 60_000 });
    await expect(result).toHaveAttribute('data-pulled', pulled);
    await expect(result).toHaveAttribute('data-felt', felt);
    await shot(page, `try-${file}`);
  }
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('the two views of the reflex path, and a chosen part of each model', async ({ page }) => {
  const log = await open(page, 'arc');
  await ready(page);
  await shot(page, 'arc-whole');
  await page.getByRole('button', { name: /Spinal cord/ }).first().click();
  await shot(page, 'arc-chosen');
  await page.getByRole('radio', { name: 'In the cord' }).click();
  await ready(page);
  await shot(page, 'arc-cord');
  await page.goto('/#neuron');
  await ready(page);
  await page.getByRole('button', { name: /Cell body/ }).first().click();
  await shot(page, 'neuron-chosen');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});
