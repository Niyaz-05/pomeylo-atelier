import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/kidney';

test('body: three views of the see-through body, and real photos of the kidneys', async ({ page }) => {
  const log = await open(page, 'body');
  const canvas = page.locator('.stage canvas');
  for (const [name, view] of [['Whole body', 'whole'], ['From behind', 'back'], ['Close up', 'close']] as const) {
    await page.getByRole('radio', { name }).click();
    await expect.poll(() => canvas.getAttribute('data-view'), { timeout: 40_000 }).toBe(view);
    await settle(page);
    await page.screenshot({ path: `${shots}/body-${view}.png` });
    for (const part of ['Kidneys', 'Urinary bladder', 'Backbone']) {
      await page.locator('.names button', { hasText: part }).click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${shots}/body-${view}-${part.split(' ').at(-1)!.toLowerCase()}.png` });
      expect(await layoutProblems(page)).toEqual([]);
    }
  }
  await page.locator('.names button', { hasText: 'Kidneys' }).click();
  await expect(page.locator('.lens p')).toContainText('sheep');
  await page.getByRole('button', { name: 'In a person' }).click();
  await expect(page.locator('.lens p')).toContainText('ultrasound');
  await settle(page);
  await page.screenshot({ path: `${shots}/body-ultrasound.png` });
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('urine: the controls change the model, pause holds it, and the four challenges can be done', async ({ page }) => {
  const log = await open(page, 'urine');
  const model = page.getByTestId('nephron');
  const canvas = page.locator('.stage canvas');
  const urine = async () => Number(await canvas.getAttribute('data-urine'));
  const row = (id: string) => page.locator(`[data-testid="in-urine"] tr[data-kind="${id}"] td`).last();
  const shot = async (name: string) => {
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${shots}/urine-${name}.png` });
    expect(await layoutProblems(page)).toEqual([]);
  };
  await expect.poll(() => canvas.getAttribute('data-urine'), { timeout: 40_000 }).toBeTruthy();
  await expect(model).toHaveAttribute('data-amount', 'normal');
  await expect(row('food')).toHaveText('No');
  const normal = await urine();
  await shot('start');
  const before = Number(await canvas.getAttribute('data-time'));
  await page.waitForTimeout(700);
  expect(Number(await canvas.getAttribute('data-time'))).toBeGreaterThan(before);
  await page.getByRole('button', { name: /Pause/ }).click();
  await page.waitForTimeout(300);
  const held = await canvas.getAttribute('data-time');
  await page.waitForTimeout(500);
  expect(await canvas.getAttribute('data-time')).toBe(held);
  await page.getByRole('radio', { name: 'Short' }).click();
  await expect(model).toHaveAttribute('data-amount', 'tiny');
  await expect.poll(urine).toBeLessThan(normal);
  await shot('short');
  await page.getByRole('button', { name: /Play/ }).click();
  await page.getByRole('radio', { name: 'Spare' }).click();
  await expect.poll(urine).toBeGreaterThan(normal);
  await shot('spare');
  await page.getByRole('radio', { name: 'Extra salt' }).click();
  await shot('spare-salt');
  await page.getByRole('button', { name: 'Taking back: on' }).click();
  await expect(row('food')).toHaveText('Yes');
  await expect(row('cell')).toHaveText('No');
  await shot('no-taking-back');
  await page.getByRole('button', { name: 'Urea', exact: true }).click();
  await expect(page.locator('.mission')).toContainText('Not that one');
  await page.getByRole('button', { name: 'Blood cells', exact: true }).click();
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(4);
  await expect(page.locator('.mission')).toContainText('All done');
  for (const [i, name] of ['Bunch of capillaries', 'Long tube'].entries()) {
    await page.locator('.names button', { hasText: name }).click();
    await shot(`part-${i + 1}`);
    await expect(page.locator('.lens')).toBeVisible();
  }
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('urine on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('every tab fits without scrolling, whatever is chosen', async ({ page }) => {
    await open(page, 'urine');
    const fits = async (name: string) => {
      await page.waitForTimeout(700);
      await page.screenshot({ path: `${shots}/phone-urine-${name}.png` });
      expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
      expect.soft(await layoutProblems(page), name).toEqual([]);
    };
    await page.getByRole('radio', { name: 'Short' }).click();
    await page.getByRole('radio', { name: 'Extra salt' }).click();
    await fits('controls');
    await page.getByRole('button', { name: 'Taking back: on' }).click();
    await fits('off');
    await page.locator('.parts button[data-part="Result"]').click();
    await fits('result');
    await page.locator('.parts button[data-part="Tasks"]').click();
    await page.getByRole('button', { name: 'Urea', exact: true }).click();
    await fits('tasks-wrong');
    await page.getByRole('button', { name: 'Blood cells', exact: true }).click();
    await page.locator('.parts button[data-part="Controls"]').click();
    await page.getByRole('button', { name: 'Taking back: off' }).click();
    await page.getByRole('radio', { name: 'Usual salt' }).click();
    await page.getByRole('radio', { name: 'Spare' }).click();
    await page.getByRole('radio', { name: 'Short' }).click();
    await page.locator('.parts button[data-part="Tasks"]').click();
    await expect(page.locator('.mission')).toContainText('All done');
    await fits('tasks-done');
  });
});
