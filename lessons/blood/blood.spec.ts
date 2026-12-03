import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shot = async (page: Page, name: string) => {
  await page.waitForTimeout(900);
  await settle(page);
  await page.screenshot({ path: `docs/screenshots/blood/${name}.png` });
  expect(await layoutProblems(page), name).toEqual([]);
};
const drawn = (page: Page) => expect.poll(() => page.locator('.stage canvas').getAttribute('width'), { timeout: 60_000 }).toBeTruthy();

test('the vessel flows and can be paused', async ({ page }) => {
  const log = await open(page, 'vessel');
  const canvas = page.locator('.stage canvas');
  const time = async () => Number(await canvas.getAttribute('data-time'));
  await expect.poll(() => canvas.getAttribute('data-time'), { timeout: 60_000 }).toBeTruthy();
  const first = await time();
  await expect.poll(time).toBeGreaterThan(first);
  await shot(page, 'vessel-flow');
  await page.getByRole('button', { name: /Pause/ }).click();
  await page.waitForTimeout(400);
  const held = await time();
  await page.waitForTimeout(600);
  expect(await time()).toBe(held);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('separating the tube and the layer challenge', async ({ page }) => {
  const log = await open(page, 'separate');
  await drawn(page);
  await shot(page, 'tube-mixed');
  const slider = page.getByRole('slider', { name: 'Spin the tube' });
  await slider.fill('50');
  await shot(page, 'tube-half');
  await slider.fill('100');
  await expect(page.locator('.names button')).toHaveCount(3);
  await shot(page, 'tube-separated');
  const answer = (i: number, name: string) => page.locator('.mission [role="group"]').nth(i).getByRole('button', { name }).click();
  await answer(0, 'Top');
  await expect(page.locator('.mission button[data-mark="wrong"]')).toHaveCount(1);
  await answer(0, 'Bottom'); await answer(1, 'Top'); await answer(2, 'Middle');
  await expect(page.getByRole('status')).toContainText('All right');
  await page.getByRole('button', { name: 'Real photo of plasma' }).click();
  await shot(page, 'tube-photo');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('clotting: steps, leak, few platelets and challenges', async ({ page }) => {
  const log = await open(page, 'clot');
  await drawn(page);
  const view = page.locator('.clot-view');
  const slider = page.getByRole('slider', { name: 'Move time forward' });
  await expect(view).toHaveAttribute('data-leak', '1.00');
  await shot(page, 'clot-0');
  for (const [v, name] of [['35', 'clot-1'], ['65', 'clot-2'], ['100', 'clot-3']] as const) {
    await slider.fill(v);
    await shot(page, name);
  }
  await expect(view).toHaveAttribute('data-leak', '0.00');
  await expect(page.getByTestId('leak')).toContainText('stopped');
  await page.getByRole('button', { name: 'Very few' }).click();
  await slider.fill('100');
  await expect(page.getByTestId('leak')).not.toContainText('stopped');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(2);
  await shot(page, 'clot-few');
  await page.getByRole('button', { name: 'go on longer' }).click();
  await page.getByRole('button', { name: 'Real photo of a clot' }).click();
  await shot(page, 'clot-photo');
  await page.getByRole('button', { name: 'Usual platelets' }).click();
  await page.getByRole('button', { name: /Watch/ }).click();
  await expect(view).toHaveAttribute('data-leak', '0.00', { timeout: 30_000 });
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('tube and clot fit without scrolling, also after answering', async ({ page }) => {
    const fits = async (name: string) => {
      await page.waitForTimeout(900);
      await page.screenshot({ path: `docs/screenshots/blood/phone-${name}.png` });
      expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
      expect.soft(await layoutProblems(page), name).toEqual([]);
    };
    await open(page, 'separate');
    await drawn(page);
    await page.getByRole('slider', { name: 'Spin the tube' }).fill('100');
    await fits('tube');
    await page.getByRole('button', { name: 'Try', exact: true }).click();
    for (let i = 0; i < 3; i++) await page.locator('.mission [role="group"]').nth(i).getByRole('button', { name: ['Bottom', 'Top', 'Middle'][i]! }).click();
    await fits('tube-try');
    await page.getByRole('button', { name: 'More', exact: true }).click();
    await fits('tube-more');
    await page.locator('nav a[href="#clot"]').click();
    await drawn(page);
    await page.getByRole('slider', { name: 'Move time forward' }).fill('100');
    await fits('clot');
    await page.getByRole('button', { name: 'Try', exact: true }).click();
    await page.getByRole('button', { name: 'go on longer' }).click();
    await fits('clot-try');
  });
});
