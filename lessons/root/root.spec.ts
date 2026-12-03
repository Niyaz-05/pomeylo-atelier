import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';
import { PARTS } from './content';
import { TASKS } from './tasks';

const shots = 'docs/screenshots/root';
const model = async (page: Page) => {
  await expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 60_000 }).toBeTruthy();
  await page.waitForTimeout(1800);
};
const closeUp = async (page: Page) => {
  const close = page.getByRole('button', { name: 'Close the close-up' });
  if (await close.count()) await close.click();
};

test('find it: the challenge is won by choosing parts, and a wrong choice is named', async ({ page }) => {
  const log = await open(page, 'inside');
  await model(page);
  const find = page.getByTestId('find');
  await find.getByRole('button', { name: 'Start' }).click();
  const name = (id: string) => page.locator('.names button').nth(PARTS.findIndex((p) => p.id === id));
  await name('xylem').click();
  await expect(find.getByRole('status')).toContainText('That is Xylem');
  await expect(find).toHaveAttribute('data-done', '0');
  for (const task of TASKS) await name(task.answer).click();
  await expect(find).toHaveAttribute('data-done', String(TASKS.length));
  await expect(find.getByRole('status')).toContainText('All found');
  await settle(page);
  await page.screenshot({ path: `${shots}/find-done.png` });
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('every part can be seen lit on the model', async ({ page }) => {
  await open(page, 'inside');
  await model(page);
  for (const [i, part] of PARTS.entries()) {
    await page.locator('.names button').nth(i).click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: `${shots}/part-${part.id}.png` });
    expect(await layoutProblems(page)).toEqual([]);
    await closeUp(page);
  }
});

test('tapping the model itself chooses the part under the finger', async ({ page }) => {
  await open(page, 'inside');
  await model(page);
  const canvas = page.locator('.stage canvas');
  const box = (await canvas.boundingBox())!;
  for (const id of ['cortex', 'meristem', 'cap'] as const) {
    const spots = JSON.parse((await canvas.getAttribute('data-spots'))!) as [number, number][];
    const i = PARTS.findIndex((p) => p.id === id);
    // Just beside the number, on the cut face of the same tissue (the cap is a thin shape at the very tip).
    const [dx, dy] = id === 'cap' ? [28, -5] : [0, 28];
    await page.mouse.click(box.x + spots[i]![0] + dx!, box.y + spots[i]![1] + dy!);
    await expect(page.locator('.note strong')).toHaveText(PARTS[i]!.name);
    await closeUp(page);
  }
});

test('water: soil, light and mineral uptake change what rises, and the challenges can be won', async ({ page }) => {
  const log = await open(page, 'water');
  await model(page);
  const meter = page.getByTestId('flow');
  const soil = page.getByRole('slider', { name: 'Soil water' });
  const found = page.getByTestId('found').locator('li[data-done="true"]');
  const shot = async (name: string) => {
    await page.waitForTimeout(900);
    await settle(page);
    await page.screenshot({ path: `${shots}/water-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  };
  await expect(found).toHaveCount(0);
  await soil.fill('100');
  await expect(meter).toHaveAttribute('data-main', 'pull');
  await expect(meter).toHaveAttribute('data-total', '1.00');
  await shot('day-wet');
  await page.getByRole('radio', { name: 'Night' }).click();
  await expect(meter).toHaveAttribute('data-main', 'push');
  await expect(meter).toContainText('root pressure');
  await shot('night');
  await page.getByRole('button', { name: /take in minerals/ }).click();
  await expect(meter).toHaveAttribute('data-total', '0.07');
  await shot('night-no-minerals');
  await soil.fill('0');
  await expect(meter).toHaveAttribute('data-main', 'none');
  await page.getByRole('radio', { name: 'Day' }).click();
  await shot('dry');
  await expect(found).toHaveCount(3);
  for (const size of [{ width: 375, height: 812 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(size);
    await soil.fill('90');
    await model(page);
    await shot(`day-${size.width}`);
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.getByRole('button', { name: 'Challenges' }).click();
  await shot('challenges-375');
  expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight)).toBeLessThanOrEqual(1);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});
