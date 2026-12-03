import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/hormones';
const model = async (page: Page) => {
  await expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 30_000 }).toBeTruthy();
  await page.waitForTimeout(1500);
};
const shot = async (page: Page, name: string) => {
  await settle(page);
  await page.screenshot({ path: `${shots}/${name}.png` });
  expect.soft(await layoutProblems(page), name).toEqual([]);
};
const press = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).click();
const fits = async (page: Page, where: string) => expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), where).toBeLessThanOrEqual(1);

test('glands: each can be chosen, the figure is seen from all sides, and fright can be tried', async ({ page }) => {
  const log = await open(page, 'glands');
  await model(page);
  await shot(page, 'glands-front');
  const box = (await page.locator('.stage canvas').boundingBox())!;
  // Drag to see the side and the back.
  for (const name of ['glands-side', 'glands-back']) {
    await page.mouse.move(box.x + box.width * 0.2, box.y + box.height * 0.5);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.2 + box.height / 4, box.y + box.height * 0.5, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(1500);
    await shot(page, name);
  }
  for (const [i, name] of ['pituitary', 'thyroid', 'adrenals', 'pancreas', 'gonads', 'hypothalamus', 'pineal', 'thymus'].entries()) {
    await page.locator('.names button').nth(i).click();
    await page.waitForTimeout(1800);
    await shot(page, `gland-${name}`);
  }
  await page.getByRole('radio', { name: 'Fright' }).click();
  await model(page);
  await shot(page, 'fright-calm');
  await press(page, 'Frightened');
  await expect(page.getByTestId('body')).toHaveAttribute('data-fright', 'true');
  await page.waitForTimeout(6000);
  await shot(page, 'fright-on');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('blood sugar: all three challenges can be done', async ({ page }) => {
  const log = await open(page, 'sugar');
  await model(page);
  const sugar = page.getByTestId('sugar');
  const done = page.getByTestId('found').locator('li[data-done="true"]');
  await shot(page, 'sugar-rest');
  await press(page, 'Eat a meal');
  await expect(sugar).toHaveAttribute('data-zone', 'high', { timeout: 20_000 });
  await shot(page, 'sugar-high');
  await expect(done).toHaveCount(1, { timeout: 90_000 });
  await press(page, 'Little insulin');
  await press(page, 'Eat a meal');
  await expect(done).toHaveCount(2, { timeout: 90_000 });
  await page.waitForTimeout(8000);
  await shot(page, 'sugar-stays-high');
  await press(page, 'Give insulin');
  await expect(done).toHaveCount(3, { timeout: 90_000 });
  await shot(page, 'sugar-done');
  for (let i = 0; i < 4; i++) await press(page, 'Give insulin');
  await expect(sugar).toHaveAttribute('data-zone', 'low', { timeout: 30_000 });
  await shot(page, 'sugar-low');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('plants: each hormone changes the model and the four cases can be matched', async ({ page }) => {
  const log = await open(page, 'plants');
  await model(page);
  await shot(page, 'plant-start');
  const hormones = page.getByRole('group', { name: 'Hormone at work' });
  for (const name of ['Auxin', 'Gibberellin', 'Cytokinin', 'Abscisic acid']) {
    await hormones.getByRole('button', { name, exact: true }).click();
    await page.getByRole('slider', { name: 'Time passing' }).fill('100');
    await page.waitForTimeout(800);
    await shot(page, `plant-${name.split(' ')[0]!.toLowerCase()}`);
  }
  await expect(page.getByTestId('plant')).toHaveAttribute('data-wilt', '1.00');
  const cases = page.getByTestId('cases');
  await cases.getByRole('button', { name: 'Auxin' }).click();
  await expect(cases.getByRole('status')).toContainText('Not that one');
  for (const [i, name] of ['Abscisic acid', 'Cytokinin', 'Auxin', 'Gibberellin'].entries()) {
    await cases.getByRole('button', { name, exact: true }).click();
    await cases.getByRole('button', { name: i === 3 ? 'Finish' : 'Next' }).click();
  }
  await expect(cases.getByRole('status')).toContainText('All four');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('the working pages fit a phone, upright and sideways', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page, 'sugar');
  await model(page);
  await press(page, 'Little insulin');
  await press(page, 'Eat a meal');
  await page.waitForTimeout(5000);
  await shot(page, 'phone-sugar');
  await fits(page, 'sugar try');
  for (const tab of ['Goals', 'Loop']) { await press(page, tab); await shot(page, `phone-sugar-${tab.toLowerCase()}`); await fits(page, tab); }
  await page.locator('nav a[href="#glands"]').click();
  await model(page);
  await page.getByRole('radio', { name: 'Fright' }).click();
  await press(page, 'Frightened');
  await page.waitForTimeout(4000);
  await shot(page, 'phone-fright');
  await fits(page, 'fright');
  await page.locator('nav a[href="#plants"]').click();
  await model(page);
  await press(page, 'Challenge');
  await page.getByTestId('cases').getByRole('button', { name: 'Abscisic acid' }).click();
  await shot(page, 'phone-challenge');
  await fits(page, 'challenge');
  await page.setViewportSize({ width: 844, height: 390 });
  await page.locator('nav a[href="#sugar"]').click();
  await model(page);
  await shot(page, 'sideways-sugar');
});
