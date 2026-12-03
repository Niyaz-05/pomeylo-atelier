import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/digestion';
const VIEWS = ['mouth', 'foodpipe', 'stomach', 'small', 'villi', 'large', 'rectum'];

test('follow the food: each stop is shown, each food is described and the picture moves', async ({ page }) => {
  const log = await open(page, 'journey');
  const canvas = page.locator('.stage canvas');
  await expect.poll(() => canvas.getAttribute('data-arrived'), { timeout: 40_000 }).toBe('true');
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${shots}/journey-0-whole.png` });
  await page.getByRole('button', { name: 'Start at the mouth' }).click();
  for (const [i, view] of VIEWS.entries()) {
    await expect(canvas).toHaveAttribute('data-view', view);
    await page.waitForTimeout(3000);
    await page.screenshot({ path: `${shots}/journey-${i + 1}-${view}.png` });
    await expect(page.getByTestId('food-news')).toContainText('Starch');
    expect(await layoutProblems(page)).toEqual([]);
    await page.getByRole('button', { name: /Next stop|See the whole path/ }).click();
  }
  await expect(canvas).toHaveAttribute('data-view', 'whole');
  // Another food tells another story.
  await page.getByRole('button', { name: 'Protein', exact: true }).click();
  await page.getByRole('button', { name: 'Start at the mouth' }).click();
  await expect(page.getByTestId('food-news')).toContainText('not yet broken down');
  // The picture moves while playing and holds still when paused.
  const before = Number(await canvas.getAttribute('data-clock'));
  await page.waitForTimeout(700);
  expect(Number(await canvas.getAttribute('data-clock'))).toBeGreaterThan(before);
  await page.getByRole('button', { name: /Pause/ }).click();
  await page.waitForTimeout(200);
  const held = await canvas.getAttribute('data-clock');
  await page.waitForTimeout(500);
  expect(await canvas.getAttribute('data-clock')).toBe(held);
  // Paused, the mouthful still goes to the next stop.
  const food = Number(await canvas.getAttribute('data-food'));
  await page.getByRole('button', { name: /Next stop/ }).click();
  await expect.poll(async () => Number(await canvas.getAttribute('data-food'))).toBeGreaterThan(food + 0.02);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('follow the food: both challenges check every tap', async ({ page }) => {
  const log = await open(page, 'journey');
  const mission = page.locator('.mission');
  const tap = (name: string) => mission.locator('.choices button', { hasText: name }).click();
  await tap('Stomach');
  await expect(mission.getByRole('status')).toContainText('Not yet');
  for (const name of ['Mouth', 'Food pipe', 'Stomach', 'Small intestine', 'Large intestine', 'Anus']) await tap(name);
  await expect(mission.getByRole('status')).toContainText('alimentary canal');
  await page.screenshot({ path: `${shots}/challenge-order.png` });
  await mission.getByRole('radio', { name: 'Where?' }).click();
  await tap('Stomach');
  await expect(mission.getByRole('status')).toContainText('Not there');
  for (const [i, name] of ['Mouth', 'Stomach', 'Small intestine', 'Small intestine', 'Large intestine'].entries()) {
    await tap(name);
    await expect(mission.getByRole('status')).toContainText('Right');
    expect(await layoutProblems(page)).toEqual([]);
    if (i === 0) await page.screenshot({ path: `${shots}/challenge-where.png` });
    await mission.getByRole('button', { name: /Next one|Start again/ }).click();
  }
  await expect(mission).toContainText('1 of 5');
  expect(serious(log.errors)).toEqual([]);
});

for (const size of [{ name: 'phone', width: 375, height: 812 }, { name: 'phone-landscape', width: 844, height: 390 }]) {
  test(`follow the food on a ${size.name}: every stop fits`, async ({ page }) => {
    await page.setViewportSize(size);
    await open(page, 'journey');
    const canvas = page.locator('.stage canvas');
    await expect.poll(() => canvas.getAttribute('data-arrived'), { timeout: 40_000 }).toBe('true');
    // Fat at the villi has the longest words.
    await page.getByRole('button', { name: 'Fat', exact: true }).click();
    await page.getByRole('button', { name: 'Start at the mouth' }).click();
    const problems: string[] = [];
    for (const view of VIEWS) {
      await expect(canvas).toHaveAttribute('data-view', view);
      await page.waitForTimeout(2600);
      await page.screenshot({ path: `${shots}/${size.name}-journey-${view}.png` });
      problems.push(...(await layoutProblems(page)).map((x) => `${view}: ${x}`));
      if (size.name === 'phone') {
        const over = await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight);
        if (over > 1) problems.push(`${view}: panel needs ${over}px of scrolling`);
      }
      await page.getByRole('button', { name: /Next stop|See the whole path/ }).click();
    }
    expect(problems).toEqual([]);
  });
}
