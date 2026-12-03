import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';
import { JOBS } from './brain';

const shots = 'docs/screenshots/brain';
const loaded = async (page: Page, view: string) => {
  await expect(page.locator('.stage canvas')).toHaveAttribute('data-view', view, { timeout: 60_000 });
  await page.waitForTimeout(1500);
  await settle(page);
};
/** Taps the number of a part where it really is on the 3D picture. */
async function tapNumber(page: Page, n: number) {
  const canvas = page.locator('.stage canvas');
  const spot = (JSON.parse((await canvas.getAttribute('data-spots'))!) as [number, number][])[n]!;
  await canvas.click({ position: { x: spot[0], y: spot[1] } });
}

const BRAIN = [
  ['In the head', 'head', ['fore', 'cerebellum', 'medulla', 'cord', 'skull']],
  ['Outside', 'outside', ['fore', 'cerebellum', 'medulla']],
  ['3 regions', 'three', ['fore', 'mid', 'hind']],
  ['Cut in half', 'cut', ['fore', 'hunger', 'mid', 'pons', 'medulla', 'cerebellum']],
] as const;
const NERVES = [['Central', 'central', 2], ['Peripheral', 'peripheral', 2], ['Protection', 'protect', 4]] as const;

test('3D views: every number can be tapped on the picture, and the cut view shows real photos', async ({ page }) => {
  const log = await open(page, 'brain');
  await loaded(page, 'head');
  for (const [radio, view, parts] of BRAIN) {
    await page.getByRole('radio', { name: radio }).click();
    await loaded(page, view);
    await page.screenshot({ path: `${shots}/view-${view}.png` });
    for (const [i, part] of parts.entries()) {
      await tapNumber(page, i);
      await expect(page.locator('.stage canvas'), `${view} ${part}`).toHaveAttribute('data-chosen', part);
      await page.waitForTimeout(500);
      await settle(page);
      await page.screenshot({ path: `${shots}/view-${view}-${part}.png` });
      const close = page.getByRole('button', { name: 'Close the close-up' });
      if (view === 'cut') await expect(close).toBeVisible();
      if (await close.count()) await close.click();
    }
  }
  await page.locator('nav a[href="#nerves"]').click();
  for (const [radio, view, count] of NERVES) {
    await page.getByRole('radio', { name: radio }).click();
    await loaded(page, view);
    await page.screenshot({ path: `${shots}/view-${view}.png` });
    for (let i = 0; i < count; i++) {
      await page.locator('.names button').nth(i).click();
      await page.waitForTimeout(500);
      await settle(page);
      await page.screenshot({ path: `${shots}/view-${view}-${i + 1}.png` });
      const close = page.getByRole('button', { name: 'Close the close-up' });
      if (await close.count()) await close.click();
    }
  }
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test('jobs: a wrong tap gives a hint, the picture answers too, and all ten can be done', async ({ page }) => {
  const log = await open(page, 'jobs');
  await loaded(page, 'jobs');
  await page.screenshot({ path: `${shots}/jobs-start.png` });
  const status = page.locator('.mission [role="status"]');
  const canvas = page.locator('.stage canvas');
  // First job: wrong first, with nothing lit; then the right part, tapped on the brain.
  await page.locator('[data-choice="medulla"]').click();
  await expect(status).toContainText('Not that one');
  await expect(canvas).toHaveAttribute('data-chosen', '');
  await page.screenshot({ path: `${shots}/jobs-wrong.png` });
  await tapNumber(page, 0);
  await expect(status).toContainText('Right');
  await expect(canvas).toHaveAttribute('data-chosen', 'fore');
  for (const [i, job] of JOBS.entries()) {
    await expect(page.getByTestId('job')).toHaveAttribute('data-job', job.id);
    if (i) await page.locator(`[data-choice="${job.answer}"]`).click();
    await page.waitForTimeout(500);
    if (i < 4) await page.screenshot({ path: `${shots}/jobs-${job.id}.png` });
    expect(await layoutProblems(page)).toEqual([]);
    await page.getByRole('button', { name: /Next job|See how you did/ }).click();
  }
  await expect(status).toContainText(`${JOBS.length - 1} of ${JOBS.length}`);
  await page.screenshot({ path: `${shots}/jobs-done.png` });
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
});

test.describe('jobs on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true });
  test('every state of the challenge fits without scrolling', async ({ page }) => {
    await open(page, 'jobs');
    await loaded(page, 'jobs');
    const fits = async (name: string) => {
      await page.waitForTimeout(250);
      expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), name).toBeLessThanOrEqual(1);
      expect.soft(await layoutProblems(page), name).toEqual([]);
    };
    for (const [i, job] of JOBS.entries()) {
      await fits(`${job.id} asked`);
      // The longest case: every wrong choice tried, then the right one.
      for (const c of ['fore', 'hunger', 'mid', 'cerebellum', 'medulla'].filter((c) => c !== job.answer)) {
        await page.locator(`[data-choice="${c}"]`).click();
        await fits(`${job.id} ${c}`);
      }
      if (i === 0) await page.screenshot({ path: `${shots}/phone-jobs-hint.png` });
      await page.locator(`[data-choice="${job.answer}"]`).click();
      await fits(`${job.id} solved`);
      if (job.id === 'balance') await page.screenshot({ path: `${shots}/phone-jobs-solved.png` });
      await page.getByRole('button', { name: /Next job|See how you did/ }).click();
    }
    await fits('done');
    await page.screenshot({ path: `${shots}/phone-jobs-done.png` });
  });
});
