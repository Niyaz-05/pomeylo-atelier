import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/flower';
const capture = async (page: Page, name: string) => {
  await page.waitForTimeout(800);
  await settle(page);
  await page.screenshot({ path: `${shots}/${name}.png` });
  expect(await layoutProblems(page), name).toEqual([]);
};

test('pollen leads to seeds step by step, no pollen leads to none, and the challenges can be done', async ({ page }) => {
  const log = await open(page, 'seed');
  await expect(page.locator('.stage canvas')).toBeVisible();
  const flower = page.getByTestId('flower');
  const time = page.getByRole('slider', { name: 'Time' });
  await expect(flower).toHaveAttribute('data-step', 'ready');
  await capture(page, 'seed-1-start');
  for (const [value, step, name] of [['10', 'travel', '2-travel'], ['25', 'pollinated', '3-pollinated'], ['48', 'tube', '4-tube'], ['70', 'fertilised', '5-fertilised'], ['90', 'seed', '6-withering'], ['100', 'seed', '7-fruit']] as const) {
    await time.fill(value);
    await expect(flower).toHaveAttribute('data-step', step);
    await capture(page, `seed-${name}`);
  }
  await page.getByRole('radio', { name: 'Other plant' }).click();
  await expect(flower).toHaveAttribute('data-step', 'ready');
  await time.fill('12');
  await capture(page, 'seed-8-from-outside');
  await expect(page.getByTestId('called')).toHaveText('Cross-pollination');
  await time.fill('100');
  await page.getByRole('radio', { name: 'Same plant' }).click();
  await expect(page.getByTestId('called')).toContainText('use your textbook’s meaning');
  await time.fill('100');
  await page.getByRole('radio', { name: 'No pollen' }).click();
  await time.fill('100');
  await expect(flower).toHaveAttribute('data-step', 'nothing');
  await capture(page, 'seed-9-no-pollen');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(4);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('both comparisons show, on a laptop and a phone', async ({ page }) => {
  await open(page, 'compare');
  for (const [shape, width, height] of [['', 1536, 730], ['phone-', 375, 812]] as const) {
    await page.setViewportSize({ width, height });
    for (const [i, name] of ['One or both', 'Pollen carriers'].entries()) {
      await page.getByRole('radio', { name }).click();
      await capture(page, `${shape}compare-view-${i + 1}`);
    }
  }
});

test('the model can be turned', async ({ page }) => {
  await open(page, 'flower');
  const canvas = page.locator('.stage canvas');
  await expect(canvas).toBeVisible();
  await page.waitForTimeout(1500);
  const box = (await canvas.boundingBox())!;
  for (const [name, dx, dy] of [['side', 0.22, 0], ['above', 0, 0.35]] as const) {
    await page.mouse.move(box.x + box.width * 0.12, box.y + box.height * 0.3);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * (0.12 + dx), box.y + box.height * (0.3 + dy), { steps: 12 });
    await page.mouse.up();
    await capture(page, `model-${name}`);
  }
});

for (const [shape, width, height] of [['phone', 375, 812], ['phone-landscape', 844, 390]] as const) {
  test.describe(`pollination on a ${shape}`, () => {
    test.use({ viewport: { width, height }, hasTouch: true });
    test('every step fits', async ({ page }) => {
      await open(page, 'seed');
      await expect(page.locator('.stage canvas')).toBeVisible();
      const time = page.getByRole('slider', { name: 'Time' });
      const fits = async (name: string) => {
        await page.waitForTimeout(900);
        await page.screenshot({ path: `${shots}/${shape}-seed-${name}.png` });
        if (shape === 'phone') expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
        expect(await layoutProblems(page), name).toEqual([]);
      };
      for (const source of ['This flower', 'Same plant', 'No pollen']) {
        await page.getByRole('radio', { name: source }).click();
        for (const value of ['10', '48', '70', '100']) {
          await time.fill(value);
          await fits(`${source.split(' ')[0]!.toLowerCase()}-${value}`);
        }
      }
      await page.getByRole('radio', { name: 'Other plant' }).click();
      await time.fill('100');
      if (shape === 'phone') await page.getByRole('button', { name: 'Challenges' }).click();
      const done = page.locator('.mission [role="status"]');
      await expect(done).toContainText('All done');
      await done.scrollIntoViewIfNeeded();
      await fits('challenges');
    });
  });
}
