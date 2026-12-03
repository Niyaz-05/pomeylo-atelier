import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shot = async (page: Page, name: string) => {
  await page.waitForTimeout(900);
  await settle(page);
  await page.screenshot({ path: `docs/screenshots/lungs/${name}.png` });
  expect(await layoutProblems(page), name).toEqual([]);
};

test('breathing: the chest moves by itself and by hand, and the challenges are checked', async ({ page }) => {
  const log = await open(page, 'breathing');
  const canvas = page.locator('.stage canvas');
  const level = async () => Number(await canvas.getAttribute('data-level'));
  const words = page.getByTestId('breath');
  await expect.poll(() => canvas.getAttribute('data-level'), { timeout: 60_000 }).toBeTruthy();
  // It breathes while playing and holds still when paused.
  const first = await level();
  await expect.poll(async () => Math.abs((await level()) - first)).toBeGreaterThan(0.05);
  await page.getByRole('button', { name: /Pause/ }).click();
  await page.waitForTimeout(600);
  const held = await level();
  await page.waitForTimeout(700);
  expect(await level()).toBeCloseTo(held, 2);
  await expect(words).toHaveAttribute('data-direction', 'still');
  await page.getByRole('button', { name: /Play/ }).click();
  await page.getByRole('radio', { name: 'Running' }).click();
  await expect(words).toHaveAttribute('data-direction', 'in');
  await page.screenshot({ path: 'docs/screenshots/lungs/breath-running.png' });
  const slider = page.getByRole('slider', { name: /Breathe by hand/ });
  await slider.fill('100');
  await expect.poll(level).toBe(1);
  await expect(words).toContainText('Holding still');
  await shot(page, 'breath-full');
  await slider.fill('0');
  await expect.poll(level).toBe(0);
  await shot(page, 'breath-out');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(2);
  await expect(page.locator('.mission [role="status"]')).toContainText('not empty');
  await page.getByRole('radio', { name: 'From the side' }).click();
  await expect(canvas).toHaveAttribute('data-view', 'side');
  await shot(page, 'breath-side-out');
  await slider.fill('100');
  await expect.poll(level).toBe(1);
  await shot(page, 'breath-side-full');
  await page.getByRole('radio', { name: 'From the front' }).click();
  await slider.fill('40');
  await expect(words).toContainText('Breathing out');
  await page.getByRole('button', { name: 'Real X-ray' }).click();
  await expect(page.locator('.glass img')).toHaveAttribute('src', '/img/xray.webp');
  await shot(page, 'breath-xray');
  await page.getByRole('button', { name: /bigger and air flows in/ }).click();
  await expect(page.locator('.options button[data-mark="right"]')).toHaveCount(1);
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('air sacs: both views, one gas at a time, the swap challenge and the air test', async ({ page }) => {
  const log = await open(page, 'sacs');
  const canvas = page.locator('.stage canvas');
  await expect.poll(() => canvas.getAttribute('data-time'), { timeout: 60_000 }).toBeTruthy();
  await shot(page, 'sacs-one');
  await page.getByRole('button', { name: /Pause/ }).click();
  await page.waitForTimeout(300);
  const held = await canvas.getAttribute('data-time');
  await page.waitForTimeout(600);
  expect(await canvas.getAttribute('data-time')).toBe(held);
  for (const [button, gas] of [['Oxygen', 'oxygen'], ['CO₂', 'carbon']] as const) {
    await page.getByRole('radio', { name: button, exact: true }).click();
    await expect(canvas).toHaveAttribute('data-gas', gas);
    await shot(page, `sacs-${gas}`);
  }
  const answer = (group: string, a: string) => page.getByRole('group', { name: group }).getByRole('button', { name: a }).click();
  await answer('Oxygen passes…', 'blood → air');
  await expect(page.locator('.choices button[data-mark="wrong"]')).toHaveCount(1);
  await answer('Oxygen passes…', 'air → blood');
  await answer('Carbon dioxide passes…', 'blood → air');
  await expect(page.getByRole('status')).toContainText('gaseous exchange');
  await page.getByRole('radio', { name: 'Breathed out' }).click();
  await expect(page.getByTestId('air')).toContainText('about 4–5%');
  await page.getByRole('radio', { name: 'Many sacs' }).click();
  await shot(page, 'sacs-many');
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('breathing and air sacs fit without scrolling, also after answering', async ({ page }) => {
    const fits = async (name: string) => {
      await page.waitForTimeout(900);
      await page.screenshot({ path: `docs/screenshots/lungs/phone-${name}.png` });
      expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
      expect.soft(await layoutProblems(page), name).toEqual([]);
    };
    await open(page, 'breathing');
    await expect.poll(() => page.locator('.stage canvas').getAttribute('data-level'), { timeout: 60_000 }).toBeTruthy();
    const slider = page.getByRole('slider', { name: /Breathe by hand/ });
    await slider.fill('100');
    await fits('breath-full');
    await slider.fill('0');
    await fits('breath-out');
    await page.getByRole('button', { name: 'Real X-ray' }).click();
    await fits('breath-xray');
    await page.getByRole('button', { name: 'Try', exact: true }).click();
    await fits('breath-try');
    await page.getByRole('button', { name: 'Predict', exact: true }).click();
    await page.getByRole('button', { name: /bigger and air flows in/ }).click();
    await fits('breath-predict');
    await page.locator('nav a[href="#sacs"]').click();
    await expect.poll(() => page.locator('.stage canvas').getAttribute('data-time'), { timeout: 60_000 }).toBeTruthy();
    await fits('sacs-parts');
    await page.getByRole('button', { name: 'Swap', exact: true }).click();
    await page.getByRole('group', { name: 'Oxygen passes…' }).getByRole('button', { name: 'air → blood' }).click();
    await page.getByRole('group', { name: 'Carbon dioxide passes…' }).getByRole('button', { name: 'blood → air' }).click();
    await fits('sacs-swap');
    await page.getByRole('button', { name: 'Air test' }).click();
    await page.getByRole('radio', { name: 'Breathed out' }).click();
    await fits('sacs-air');
    await page.getByRole('button', { name: 'Energy' }).click();
    await fits('sacs-energy');
  });
});
