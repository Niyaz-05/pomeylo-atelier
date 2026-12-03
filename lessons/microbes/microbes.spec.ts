import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

test('dough rises only with living yeast, and the three challenges can be done', async ({ page }) => {
  const log = await open(page, 'rise');
  const dough = page.getByTestId('dough');
  const wait = page.getByRole('slider', { name: 'Waiting time' });
  const shot = async (name: string) => {
    await page.waitForTimeout(700);
    await settle(page);
    await page.screenshot({ path: `docs/screenshots/microbes/rise-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  };
  await expect(dough).toHaveAttribute('data-rise', 'none');
  await shot('start');
  await wait.fill('35');
  await shot('part-way');
  await wait.fill('100');
  await expect(dough).toHaveAttribute('data-rise', 'lot');
  await shot('warm');
  await page.getByRole('radio', { name: 'Cold' }).click();
  await expect(dough).toHaveAttribute('data-rise', 'little');
  await shot('cold');
  await page.getByRole('radio', { name: 'Very hot' }).click();
  await expect(dough).toHaveAttribute('data-rise', 'none');
  await shot('hot');
  await page.getByRole('radio', { name: 'Warm' }).click();
  await page.getByRole('radio', { name: 'No yeast' }).click();
  await expect(dough).toHaveAttribute('data-rise', 'none');
  await shot('no-yeast');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('dough on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('controls and finished challenges fit without scrolling', async ({ page }) => {
    await open(page, 'rise');
    await page.getByRole('slider', { name: 'Waiting time' }).fill('100');
    const fits = async (name: string) => {
      await page.waitForTimeout(900);
      await page.screenshot({ path: `docs/screenshots/microbes/phone-rise-${name}.png` });
      expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
    };
    for (const [name, button] of [['risen', 'Warm'], ['cold', 'Cold'], ['hot', 'Very hot']] as const) {
      await page.getByRole('radio', { name: button }).click();
      await fits(name);
    }
    await page.getByRole('radio', { name: 'Warm' }).click();
    await page.getByRole('radio', { name: 'No yeast' }).click();
    await fits('no-yeast');
    await page.getByRole('button', { name: 'Challenges' }).click();
    await expect(page.getByRole('status')).toContainText('All done');
    await fits('challenges');
  });
});
