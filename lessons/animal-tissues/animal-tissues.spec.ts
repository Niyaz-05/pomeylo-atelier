import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';
import { PLACES, TISSUES } from './content';
import { CASES, KIND_NAMES, MUSCLE_NAMES } from './identify';
import { JOBS } from './tissues';

const shots = 'docs/screenshots/animal-tissues';
const SIZES = [{ name: 'laptop', width: 1536, height: 730 }, { name: 'phone', width: 375, height: 812 }];
const overflow = (page: Page) => page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight);

/** Waits until the camera has arrived and the picture in the circle has loaded. */
async function arrived(page: Page, view: string) {
  const canvas = page.locator('.stage canvas');
  await expect(canvas).toHaveAttribute('data-view', view, { timeout: 40_000 });
  await expect(canvas).toHaveAttribute('data-still', 'true');
  await settle(page);
}

for (const size of SIZES) {
  test(`body (${size.name}): each tissue and each of its places is shown, with its real photo`, async ({ page }) => {
    await page.setViewportSize(size);
    const log = await open(page, 'tissues');
    await arrived(page, 'all/-');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${shots}/body-${size.name}-all.png` });
    for (const tissue of TISSUES) {
      await page.getByRole('radio', { name: tissue.button, exact: true }).click();
      await arrived(page, `${tissue.id}/-`);
      await page.screenshot({ path: `${shots}/body-${size.name}-${tissue.id}.png` });
      expect(await layoutProblems(page)).toEqual([]);
      for (const place of PLACES.filter((p) => p.kind === tissue.id)) {
        await page.locator('.names button', { hasText: place.name }).click();
        await arrived(page, `${tissue.id}/${place.id}`);
        if (place.photo) await expect(page.locator('.lens p')).toContainText(place.photo.name);
        else await expect(page.locator('.lens')).toHaveCount(0);
        await page.screenshot({ path: `${shots}/body-${size.name}-${tissue.id}-${place.id}.png` });
        expect(await layoutProblems(page)).toEqual([]);
        if (size.name === 'phone') expect(await overflow(page), place.id).toBeLessThanOrEqual(1);
      }
    }
    expect(serious(log.errors)).toEqual([]);
    expect(log.external).toEqual([]);
  });
}

test('the job challenge is checked and shows the tissue on the body', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const log = await open(page, 'tissues');
  await arrived(page, 'all/-');
  await page.locator('.parts button', { hasText: 'Challenge' }).click();
  const choice = (kind: string) => page.locator('.choices button', { hasText: TISSUES.find((t) => t.id === kind)!.button });
  const wrong = TISSUES.find((t) => t.id !== JOBS[0]!.answer)!.id;
  await choice(wrong).click();
  await expect(page.locator('.mission')).toContainText('Not that one');
  await expect(choice(wrong)).toBeDisabled();
  for (const [i, job] of JOBS.entries()) {
    await choice(job.answer).click();
    await arrived(page, `${job.answer}/-`);
    await expect(page.locator('.mission [role="status"]')).toContainText(job.why);
    if (i < 2) await page.screenshot({ path: `${shots}/challenge-${i + 1}.png` });
    expect(await layoutProblems(page)).toEqual([]);
    expect(await overflow(page), job.id).toBeLessThanOrEqual(1);
    await page.getByRole('button', { name: /Next job|See my score/ }).click();
  }
  await expect(page.locator('.mission')).toContainText(`${JOBS.length - 1} of ${JOBS.length} right first time`);
  expect(serious(log.errors)).toEqual([]);
});

for (const size of SIZES) {
  test(`identify (${size.name}): every mystery slide can be named, and the clue is shown`, async ({ page }) => {
    await page.setViewportSize(size);
    const log = await open(page, 'identify');
    const check = async (where: string) => {
      expect(await layoutProblems(page), where).toEqual([]);
      if (size.name === 'phone') expect(await overflow(page), where).toBeLessThanOrEqual(1);
    };
    for (const [i, item] of CASES.entries()) {
      await expect(page.locator('.mission')).toHaveAttribute('data-picture', item.id);
      await expect(page.locator('.pin')).toHaveCount(0);
      await settle(page);
      await page.screenshot({ path: `${shots}/identify-${size.name}-${i + 1}.png` });
      if (i === 0) {
        await page.locator('.choices button', { hasText: KIND_NAMES.nerve }).click();
        await page.getByRole('button', { name: 'Not that one. Show a hint' }).click();
        await expect(page.locator('.mission')).toContainText(item.hint);
        await check(`${item.id} hint`);
      }
      await page.locator('.choices button', { hasText: KIND_NAMES[item.kind] }).click();
      if (item.muscle) {
        await page.getByRole('button', { name: 'Show a hint' }).click();
        await check(`${item.id} muscle`);
        await page.locator('.choices button', { hasText: MUSCLE_NAMES[item.muscle] }).click();
      }
      await expect(page.locator('.note')).toContainText(item.name);
      await page.getByRole('button', { name: 'Look here' }).click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: `${shots}/identify-${size.name}-${i + 1}-clue.png` });
      await check(`${item.id} named`);
      await page.getByRole('button', { name: /Next picture|See my score/ }).click();
    }
    await expect(page.locator('.mission')).toContainText(`${CASES.length - 1} of ${CASES.length}`);
    expect(serious(log.errors)).toEqual([]);
    expect(log.external).toEqual([]);
  });
}
