import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/muscles';
const SIZES = [{ name: 'laptop', width: 1536, height: 730 }, { name: 'phone', width: 375, height: 812 }];
const overflow = (page: Page) => page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight);

for (const size of SIZES) {
  test(`arm (${size.name}): the pair bends, straightens and holds the elbow`, async ({ page }) => {
    await page.setViewportSize(size);
    const log = await open(page, 'arm');
    const canvas = page.locator('.stage canvas'), arm = page.getByTestId('arm');
    await expect.poll(() => canvas.getAttribute('data-spots'), { timeout: 90_000 }).toBeTruthy();
    const shot = async (name: string) => {
      await settle(page);
      await page.screenshot({ path: `${shots}/arm-${size.name}-${name}.png` });
      expect(await layoutProblems(page), name).toEqual([]);
      if (size.name === 'phone') expect(await overflow(page), name).toBeLessThanOrEqual(1);
    };
    const button = (muscle: string) => page.getByRole('button', { name: new RegExp(`(Signal|Stop) ${muscle}`) });
    await page.waitForTimeout(1000);
    await shot('1-straight');
    await button('biceps').click();
    await expect(arm).toHaveAttribute('data-angle', '135', { timeout: 60_000 });
    await expect(canvas).toHaveAttribute('data-angle', '135');
    await shot('3-bent');
    await button('biceps').click();
    await button('triceps').click();
    await expect.poll(async () => Number(await arm.getAttribute('data-angle')), { intervals: [50] }).toBeLessThan(100);
    await button('biceps').click();
    await expect(arm).toContainText('held still');
    await shot('2-held');
    await button('biceps').click();
    await expect(arm).toHaveAttribute('data-angle', '0', { timeout: 60_000 });
    await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
    await shot('4-goals');
    expect(serious(log.errors)).toEqual([]);
    expect(log.external).toEqual([]);
  });
}
