import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';
import { VIEWS } from './content';

const shots = 'docs/screenshots/skin';
const model = async (page: Page) => {
  await expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 120_000 }).toBeTruthy();
  await page.waitForTimeout(2500);
};

test('tapping the block itself chooses the layer under the finger', async ({ page }) => {
  await open(page, 'block');
  await model(page);
  const canvas = page.locator('.stage canvas');
  const box = (await canvas.boundingBox())!;
  const spots = JSON.parse((await canvas.getAttribute('data-spots'))!) as [number, number][];
  for (const id of ['dermis', 'fat']) {
    const i = VIEWS[0]!.parts.findIndex((p) => p.id === id);
    // Just beside the number, on the same layer of the cut side.
    await page.mouse.click(box.x + spots[i]![0] + 40, box.y + spots[i]![1]);
    await expect(page.locator('.note strong')).toHaveText(VIEWS[0]!.parts[i]!.name);
    const close = page.getByRole('button', { name: 'Close the close-up' });
    await close.click();
  }
});

test('heat: hot, cold and fright change the skin, and the challenges are won', async ({ page }) => {
  const log = await open(page, 'heat');
  await expect.poll(() => page.locator('.stage canvas').getAttribute('width'), { timeout: 120_000 }).toBeTruthy();
  await page.waitForTimeout(3000);
  const meter = page.getByTestId('heat');
  const air = page.getByRole('slider', { name: 'Air temperature in degrees' });
  const shot = async (name: string) => {
    await settle(page);
    await page.screenshot({ path: `${shots}/heat-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  };
  await shot('comfortable');
  await air.fill('38');
  await expect(meter).toHaveAttribute('data-sweat', 'a lot');
  await expect(meter).toHaveAttribute('data-blood', 'more than usual');
  await shot('hot');
  await air.fill('6');
  await expect(meter).toHaveAttribute('data-bumps', 'yes');
  await expect(meter).toHaveAttribute('data-blood', 'less than usual');
  await shot('cold');
  await air.fill('24');
  await page.getByRole('button', { name: /Sudden fright/ }).click();
  await expect(meter).toHaveAttribute('data-blood', 'less than usual');
  await shot('fright');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
  await air.fill('40');
  await page.getByRole('button', { name: /Running/ }).click();
  for (const size of [{ width: 375, height: 812 }, { width: 844, height: 390 }]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(2000);
    await shot(`busy-${size.width}`);
    if (size.width === 375) expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight)).toBeLessThanOrEqual(1);
  }
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});
