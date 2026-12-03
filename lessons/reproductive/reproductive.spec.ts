import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/reproductive';
const capture = async (page: Page, name: string) => {
  await page.waitForTimeout(700);
  await settle(page);
  await page.screenshot({ path: `${shots}/${name}.png` });
  expect(await layoutProblems(page), name).toEqual([]);
};

test('both journeys run step by step and the challenges can be done', async ({ page }) => {
  const log = await open(page, 'journey');
  await expect(page.locator('.stage canvas')).toBeVisible();
  await page.waitForTimeout(1500);
  const state = page.getByTestId('journey');
  const time = page.getByRole('slider', { name: 'Time' });
  for (const [value, step] of [['0', 'released'], ['20', 'tube'], ['32', 'tube'], ['40', 'fertilised'], ['62', 'moving'], ['80', 'implanted'], ['100', 'growing']] as const) {
    await time.fill(value);
    await expect(state).toHaveAttribute('data-step', step);
    await capture(page, `journey-yes-${value}`);
  }
  await page.getByRole('radio', { name: 'Not fertilised' }).click();
  await expect(state).toHaveAttribute('data-step', 'released');
  for (const [value, step] of [['40', 'unfertilised'], ['70', 'moving'], ['85', 'shed'], ['100', 'shed']] as const) {
    await time.fill(value);
    await expect(state).toHaveAttribute('data-step', step);
    await capture(page, `journey-no-${value}`);
  }
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

for (const [shape, width, height] of [['phone', 375, 812], ['phone-landscape', 844, 390]] as const) {
  test.describe(`journey on a ${shape}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true });
    test('every step fits', async ({ page }) => {
      await open(page, 'journey');
      await expect(page.locator('.stage canvas')).toBeVisible();
      await page.waitForTimeout(1500);
      const time = page.getByRole('slider', { name: 'Time' });
      const fits = async (name: string) => {
        await page.waitForTimeout(600);
        await page.screenshot({ path: `${shots}/${shape}-journey-${name}.png` });
        if (shape === 'phone') expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
        expect(await layoutProblems(page), name).toEqual([]);
      };
      for (const choice of ['Fertilised', 'Not fertilised']) {
        await page.getByRole('radio', { name: choice, exact: true }).click();
        for (const value of ['40', '62', '100']) {
          await time.fill(value);
          await fits(`${choice === 'Fertilised' ? 'yes' : 'no'}-${value}`);
        }
      }
      await page.getByRole('radio', { name: 'Fertilised', exact: true }).click();
      for (const value of ['40', '100']) await time.fill(value);
      if (shape === 'phone') await page.getByRole('button', { name: 'Challenges' }).click();
      const done = page.locator('.mission [role="status"]');
      await expect(done).toContainText('All done');
      await done.scrollIntoViewIfNeeded();
      await fits('challenges');
    });
  });
}
