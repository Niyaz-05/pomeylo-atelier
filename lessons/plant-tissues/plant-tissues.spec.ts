import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';
import { STEM_PARTS, TUBE_PARTS } from './content';
import { STEM_TASKS, TUBE_TASKS } from './tasks';

const shots = 'docs/screenshots/plant-tissues';
const model = async (page: Page) => {
  await expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 30_000 }).toBeTruthy();
  await page.waitForTimeout(1500);
};

test('find it: both challenges are won by choosing parts, and a wrong choice is named', async ({ page }) => {
  const log = await open(page, 'stem');
  await model(page);
  const find = page.getByTestId('find');
  for (const [view, parts, tasks] of [['Whole stem', STEM_PARTS, STEM_TASKS], ['Inside the tubes', TUBE_PARTS, TUBE_TASKS]] as const) {
    await page.getByRole('radio', { name: view }).click();
    await model(page);
    await find.getByRole('button', { name: 'Start' }).click();
    const name = (id: string) => page.locator('.names button').nth(parts.findIndex((p) => p.id === id));
    const wrong = parts.find((p) => p.id !== tasks[0]!.answer)!;
    await name(wrong.id).click();
    await expect(find.getByRole('status')).toContainText(`That is ${wrong.name}`);
    await expect(find).toHaveAttribute('data-done', '0');
    for (const task of tasks) await name(task.answer).click();
    await expect(find).toHaveAttribute('data-done', String(tasks.length));
    await expect(find.getByRole('status')).toContainText('All found');
  }
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('tapping the model itself chooses the part under the finger', async ({ page }) => {
  await open(page, 'stem');
  await model(page);
  const canvas = page.locator('.stage canvas');
  const box = (await canvas.boundingBox())!;
  const spots = JSON.parse((await canvas.getAttribute('data-spots'))!) as [number, number][];
  for (const id of ['parenchyma', 'xylem'] as const) {
    const i = STEM_PARTS.findIndex((p) => p.id === id);
    // Just beside the number, on the cut surface of the same tissue.
    await page.mouse.click(box.x + spots[i]![0], box.y + spots[i]![1] + 30);
    await expect(page.locator('.note strong')).toHaveText(STEM_PARTS[i]!.name);
    await page.getByRole('button', { name: 'Close the close-up' }).click();
  }
});

test('growth: each tissue changes the plant in its own way', async ({ page }) => {
  const log = await open(page, 'growth');
  await model(page);
  const meter = page.getByTestId('growth');
  const weeks = page.getByRole('slider', { name: 'Weeks of growth' });
  const press = (name: RegExp) => page.getByRole('button', { name }).click();
  const shot = async (name: string) => {
    await settle(page);
    await page.screenshot({ path: `${shots}/growth-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  };
  await shot('start');
  await weeks.fill('4');
  await expect(meter).not.toHaveAttribute('data-taller', '0');
  await expect(meter).not.toHaveAttribute('data-thicker', '0');
  await shot('all');
  await press(/Tip$/);
  await press(/Node$/);
  await expect(meter).toHaveAttribute('data-taller', '0');
  await shot('side-only');
  await press(/Cut off the tip/);
  await press(/Node$/);
  await expect(meter).not.toHaveAttribute('data-taller', '0');
  await shot('cut');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(2);
  for (const size of [{ width: 375, height: 812 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(size);
    await model(page);
    await shot(`cut-${size.width}`);
  }
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});
