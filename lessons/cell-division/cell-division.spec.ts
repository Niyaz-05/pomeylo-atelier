import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const shots = 'docs/screenshots/cell-division';
const SIZES = [
  { name: 'laptop', width: 1536, height: 730, touch: false },
  { name: 'phone', width: 375, height: 812, touch: true },
];
const PAGES = {
  mitosis: ['start', 'copy', 'show', 'line', 'pull', 'two'],
  meiosis: ['start', 'copy', 'pairs', 'part', 'two', 'again', 'four', 'join'],
};

const model = (page: Page) => page.getByTestId('model');
const still = async (page: Page, step: string) => {
  await expect(model(page)).toHaveAttribute('data-step', step);
  await expect(model(page)).toHaveAttribute('data-moving', 'false', { timeout: 30_000 });
  await settle(page);
};
const drawn = async (page: Page) => {
  await expect.poll(() => page.locator('canvas').getAttribute('data-spots'), { timeout: 60_000 }).toBeTruthy();
  await page.waitForTimeout(1500);
};
const next = (page: Page) => page.getByRole('button', { name: 'Next step' }).click();
/** On a phone the panel shows one part at a time. */
const part = async (page: Page, name: string) => {
  const tab = page.locator(`.parts button[data-part="${name}"]`);
  if (await tab.count()) await tab.click();
};
const fits = async (page: Page, where: string) => {
  expect.soft(await layoutProblems(page), where).toEqual([]);
  if (page.viewportSize()!.width < 600) expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), `${where}: panel scroll`).toBeLessThanOrEqual(1);
};
/** Chooses every named part, keeping a picture of each close-up that opens. */
const everyPart = async (page: Page, where: string) => {
  await part(page, 'Parts');
  for (const [j, name] of (await page.locator('.names button').all()).entries()) {
    await name.click();
    await expect(page.locator('.note strong')).toBeVisible();
    await settle(page);
    await fits(page, `${where} part ${j + 1}`);
    await page.screenshot({ path: `${shots}/${where}-part-${j + 1}.png` });
    if (await page.locator('.glass').count()) await page.getByRole('button', { name: 'Close the close-up' }).click();
  }
  await part(page, 'This step');
};

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch });

    for (const [id, steps] of Object.entries(PAGES)) {
      test(`${id}: every step is drawn and every part can be chosen`, async ({ page }) => {
        test.setTimeout(480_000);
        const log = await open(page, id);
        await drawn(page);
        for (const [i, step] of steps.entries()) {
          await still(page, step);
          await page.screenshot({ path: `${shots}/${size.name}-${id}-${i + 1}-${step}.png` });
          await fits(page, `${id} ${step}`);
          await everyPart(page, `${size.name}-${id}-${i + 1}-${step}`);
          if (i < steps.length - 1) await next(page);
        }
        expect(serious(log.errors)).toEqual([]);
        expect(log.external).toEqual([]);
      });
    }

    for (const [id, wrong, right, goal] of [['mitosis', '2', '4', 'pull'], ['meiosis', '4', '2', 'join']] as const) {
      test(`${id} challenges: a wrong number and step are refused, the right ones accepted`, async ({ page }) => {
        await open(page, id);
        await drawn(page);
        await part(page, 'Challenges');
        const numbers = page.getByRole('group', { name: 'Number of chromosomes' });
        await numbers.getByRole('button', { name: wrong, exact: true }).click();
        await expect(page.getByTestId('count-answer')).toContainText('Not yet');
        await fits(page, `${id} wrong number`);
        await expect(page.getByRole('button', { name: 'Check this step' })).toHaveCount(0);
        await numbers.getByRole('button', { name: right, exact: true }).click();
        await expect(page.getByTestId('count-answer')).toContainText('Right');
        await page.getByRole('button', { name: 'Check this step' }).click();
        await expect(page.getByTestId('find-answer')).toContainText('Not this step');
        await fits(page, `${id} challenges wrong`);
        await page.screenshot({ path: `${shots}/${size.name}-${id}-challenges-wrong.png` });
        for (let i = 0; i < PAGES[id].indexOf(goal); i++) await next(page);
        await page.getByRole('button', { name: 'Check this step' }).click();
        await expect(page.getByTestId('find-answer')).toContainText('Yes');
        await still(page, goal);
        await page.screenshot({ path: `${shots}/${size.name}-${id}-challenges.png` });
        await fits(page, `${id} challenges done`);
      });
    }

    test('fission: two from one, then many from one', async ({ page }) => {
      test.setTimeout(480_000);
      const log = await open(page, 'fission');
      await drawn(page);
      for (const [kind, button, steps] of [
        ['binary', 'Binary: into two', ['one', 'nucleus', 'pinch', 'two']],
        ['multiple', 'Multiple: into many', ['one', 'nuclei', 'cells', 'free']],
      ] as const) {
        await page.getByRole('radio', { name: button }).click();
        await expect(model(page)).toHaveAttribute('data-kind', kind);
        await drawn(page);
        for (const [i, step] of steps.entries()) {
          await still(page, step);
          await page.screenshot({ path: `${shots}/${size.name}-${kind}-${i + 1}-${step}.png` });
          await fits(page, `${kind} ${step}`);
          await everyPart(page, `${size.name}-${kind}-${i + 1}-${step}`);
          if (i < steps.length - 1) await next(page);
        }
      }
      await part(page, 'Challenges');
      await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(2);
      await fits(page, 'fission challenges');
      await page.screenshot({ path: `${shots}/${size.name}-fission-challenges.png` });
      expect(serious(log.errors)).toEqual([]);
      expect(log.external).toEqual([]);
    });
  });
}
