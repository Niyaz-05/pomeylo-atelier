import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/eye';

for (const [tab, views, part] of [['eye', ['Front', 'From the side', 'In its socket'], 'Iris'], ['inside', ['Cut open', 'Look inside'], 'Retina']] as const) {
  test(`${tab}: every view of the 3D model and a chosen part`, async ({ page }) => {
    const log = await open(page, tab);
    for (const [i, view] of views.entries()) {
      await page.getByRole('radio', { name: view }).click();
      await expect(page.locator('.stage canvas')).toHaveAttribute('data-spots', /\[/, { timeout: 40_000 });
      await settle(page);
      await page.screenshot({ path: `${shots}/${tab}-${i + 1}.png` });
      expect(await layoutProblems(page)).toEqual([]);
    }
    await page.getByRole('radio', { name: views[0] }).click();
    await page.locator('.names button', { hasText: part }).first().click();
    await expect(page.locator('.lens')).toBeVisible();
    await settle(page);
    await page.screenshot({ path: `${shots}/${tab}-chosen.png` });
    expect(serious(log.errors)).toEqual([]);
    expect(log.external).toEqual([]);
  });
}

test('see: focusing, glasses, pupil and the four challenges', async ({ page }) => {
  const log = await open(page, 'see');
  const model = page.getByTestId('focus');
  const pick = (name: string) => page.getByRole('radio', { name, exact: true }).click();
  const shot = async (name: string) => {
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${shots}/see-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  };
  await expect(page.locator('.stage canvas')).toBeVisible({ timeout: 40_000 });
  await page.waitForTimeout(2500);
  await expect(model).toHaveAttribute('data-where', 'on');
  await shot('start');
  await pick('25 cm');
  await expect(model).toHaveAttribute('data-lens', '4');
  await shot('near');
  await pick('Far away');
  await pick('Near-sight');
  await expect(model).toHaveAttribute('data-where', 'front');
  await shot('nearsight');
  await pick('Concave');
  await expect(model).toHaveAttribute('data-where', 'on');
  await shot('concave');
  await pick('Far-sight');
  await pick('No glasses');
  await pick('25 cm');
  await expect(model).toHaveAttribute('data-where', 'behind');
  await shot('farsight');
  await pick('Convex');
  await expect(model).toHaveAttribute('data-where', 'on');
  await shot('convex');
  await pick('Bright light');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(4);
  await shot('bright');
  await page.getByRole('button', { name: 'See the pupil' }).click();
  await page.waitForTimeout(1800);
  await shot('pupil-small');
  await pick('Dim light');
  await shot('pupil-wide');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('see on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('every tab fits without scrolling', async ({ page }) => {
    await open(page, 'see');
    await page.waitForTimeout(2500);
    for (const name of ['Eye', 'Look', 'Result', 'Tasks']) {
      await page.locator(`.parts button[data-part="${name}"]`).click();
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${shots}/phone-see-${name.toLowerCase()}.png` });
      expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
      expect.soft(await layoutProblems(page), name).toEqual([]);
    }
  });
});
