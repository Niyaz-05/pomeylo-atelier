import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/seed';
const shoot = async (page: Page, name: string) => {
  await page.waitForTimeout(700);
  await settle(page);
  await page.screenshot({ path: `${shots}/${name}.png` });
  expect.soft(await layoutProblems(page), name).toEqual([]);
};

for (const size of [{ name: 'laptop', width: 1536, height: 730 }, { name: 'phone', width: 375, height: 812 }, { name: 'landscape', width: 844, height: 390 }]) {
  test(`the seed grows only with water, air and warmth (${size.name})`, async ({ page }) => {
    await page.setViewportSize(size);
    const log = await open(page, 'sprout');
    const seed = page.getByTestId('sprout');
    const wait = page.getByRole('slider', { name: 'Waiting time' });
    const need = (id: string) => page.locator(`button[data-need="${id}"]`);
    await expect(seed).toHaveAttribute('data-stage', '0');
    for (let i = 0; i <= 6; i++) {
      await wait.fill(String(i));
      await expect(seed).toHaveAttribute('data-stage', String(i));
      await shoot(page, `sprout-${size.name}-stage-${i + 1}`);
    }
    for (const id of ['water', 'air', 'warmth']) {
      await need(id).click();
      await expect(seed).toHaveAttribute('data-stage', '0');
      await shoot(page, `sprout-${size.name}-no-${id}`);
      if (size.name === 'phone') expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), id).toBeLessThanOrEqual(1);
      await need(id).click();
    }
    // The longest explanation: nothing at all.
    for (const id of ['water', 'air', 'warmth']) await need(id).click();
    await shoot(page, `sprout-${size.name}-nothing`);
    if (size.name === 'phone') {
      expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), 'nothing').toBeLessThanOrEqual(1);
      await page.getByRole('button', { name: 'Challenges' }).click();
    }
    await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(4);
    await expect(page.locator('.mission [role="status"]')).toContainText('All done');
    await shoot(page, `sprout-${size.name}-challenges`);
    if (size.name === 'phone') expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), 'challenges').toBeLessThanOrEqual(1);
    expect(serious(log.errors)).toEqual([]);
    expect(log.external).toEqual([]);
  });

  test(`each part of the 3D seed can be tapped on the model (${size.name})`, async ({ page }) => {
    await page.setViewportSize(size);
    const log = await open(page, 'seed');
    const canvas = page.locator('.stage canvas');
    for (const [view, count] of [['Opened', 4], ['Whole seed', 2]] as const) {
      await page.getByRole('radio', { name: view }).click();
      await expect.poll(async () => (JSON.parse((await canvas.getAttribute('data-spots')) ?? '[]') as unknown[]).length).toBe(count);
      await page.waitForTimeout(1200);
      await shoot(page, `seed-${size.name}-${count === 4 ? 'opened' : 'whole'}`);
      const spots = JSON.parse((await canvas.getAttribute('data-spots'))!) as [number, number][];
      const box = (await canvas.boundingBox())!;
      for (const [i, [x, y]] of spots.entries()) {
        expect(x > 16 && y > 16 && x < box.width - 16 && y < box.height - 16, `${view} number ${i + 1} on screen`).toBe(true);
        await page.mouse.click(box.x + x, box.y + y);
        await expect(page.locator('.glass, .note strong').first()).toBeVisible();
        await shoot(page, `seed-${size.name}-${count === 4 ? 'opened' : 'whole'}-${i + 1}`);
        const close = page.getByRole('button', { name: 'Close the close-up' });
        if (await close.count()) await close.click();
      }
    }
    expect(serious(log.errors)).toEqual([]);
    expect(log.external).toEqual([]);
  });
}
