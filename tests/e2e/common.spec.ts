/**
 * The checks every lesson must pass, found from the page itself: layout at three sizes, no errors,
 * no outside requests, every named part, the whole quiz, and a phone that never needs scrolling.
 * Screenshots go to docs/screenshots/<lesson>/ for a person to look at.
 */
import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from './helpers';

const lesson = process.env.LESSON ?? 'leaf';
const shots = `docs/screenshots/${lesson}`;
const SIZES = [
  { name: 'phone', width: 375, height: 812, touch: true },
  { name: 'laptop', width: 1536, height: 730, touch: false },
  { name: 'phone-landscape', width: 844, height: 390, touch: true },
];

/** Waits until the picture, and any 3D model, is on screen. */
async function ready(page: Page) {
  await page.waitForLoadState('networkidle');
  if (await page.locator('.stage canvas').count()) {
    await expect.poll(() => page.locator('.stage canvas').first().getAttribute('width'), { timeout: 30_000 }).toBeTruthy();
    await page.waitForTimeout(1500);
  }
  await settle(page);
}
const pageIds = (page: Page) => page.locator('nav a').evaluateAll((links) => links.map((a) => a.getAttribute('href')!.slice(1)));
const go = async (page: Page, id: string) => {
  await page.locator(`nav a[href="#${id}"]`).click();
  await expect(page.locator(`.app[data-tab="${id}"]`)).toBeVisible();
  await ready(page);
};

for (const size of SIZES) {
  test.describe(`common ${size.name}`, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch });
    test('every page fills the window, reads well and loads cleanly', async ({ page }) => {
      const log = await open(page);
      for (const id of await pageIds(page)) {
        await go(page, id);
        expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([size.width, size.height]);
        await page.screenshot({ path: `${shots}/${size.name}-${id}.png` });
        expect.soft(await layoutProblems(page), `${size.name} ${id}`).toEqual([]);
      }
      expect(serious(log.errors)).toEqual([]);
      expect(log.external).toEqual([]);
    });
  });
}

test('every named part can be chosen and is described', async ({ page }) => {
  const log = await open(page);
  for (const id of await pageIds(page)) {
    await go(page, id);
    const tabs = await page.getByRole('tab').count();
    const views = await page.locator('.panel [role="radio"]').count();
    for (let v = 0; v < Math.max(1, tabs, views); v++) {
      if (tabs) await page.getByRole('tab').nth(v).click();
      else if (views) await page.locator('.panel [role="radio"]').nth(v).click();
      if (tabs || views) { await ready(page); await page.screenshot({ path: `${shots}/page-${id}-${v + 1}.png` }); }
      for (const [i, name] of (await page.locator('.names button').all()).entries()) {
        await name.click();
        await expect(page.locator('.note strong')).toBeVisible();
        await page.waitForTimeout(450);
        if (i === 0 || i === 2) await page.screenshot({ path: `${shots}/page-${id}-${v + 1}-part-${i + 1}.png` });
        const lens = page.locator('.glass');
        if (await lens.count()) {
          const [l, s] = [(await lens.boundingBox())!, (await page.locator('.view').boundingBox())!];
          expect(l.x >= s.x - 1 && l.y >= s.y - 1 && l.x + l.width <= s.x + s.width + 1 && l.y + l.height <= s.y + s.height + 1, `${id} circle inside the picture`).toBe(true);
          await page.getByRole('button', { name: 'Close the close-up' }).click();
        }
      }
    }
  }
  expect(serious(log.errors)).toEqual([]);
});

test('the quiz runs to a review of all eight', async ({ page }) => {
  await open(page, 'quiz');
  for (let i = 0; i < 8; i++) {
    await settle(page);
    await page.screenshot({ path: `${shots}/quiz-${i + 1}.png` });
    await page.locator('.options button').nth(i % 4).click();
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: /Next question|See my score/ }).click();
  }
  await expect(page.getByRole('status')).toContainText('of 8');
  await expect(page.locator('.review li')).toHaveCount(8);
  await expect(page.getByRole('link', { name: 'Sources' })).toHaveAttribute('href', '/credits.html');
  await page.goto('/credits.html');
  await expect(page.locator('li').first()).toBeVisible();
});

test('an upright phone never needs to scroll a panel', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page);
  const problems: string[] = [];
  const check = async (where: string) => {
    await page.waitForTimeout(500);
    const over = await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight);
    if (over > 1) problems.push(`${where}: panel needs ${over}px of scrolling`);
    problems.push(...(await layoutProblems(page)).map((x) => `${where}: ${x}`));
  };
  for (const id of await pageIds(page)) {
    if (id === 'quiz') continue;
    await go(page, id);
    if (id === 'differences') {
      const questions = page.locator('.numbers button');
      for (let q = 0; q < Math.max(1, await questions.count()); q++) {
        if (await questions.count()) await questions.nth(q).click();
        const tabs = page.locator('.parts button');
        for (let i = 0; i < (await tabs.count()); i++) { await tabs.nth(i).click(); await settle(page); await check(`differences question ${q + 1} part ${i + 1}`); }
        await page.screenshot({ path: `${shots}/differ-phone-${q + 1}.png` });
      }
      continue;
    }
    const parts = page.locator('.parts button');
    for (let i = 0; i < Math.max(1, await parts.count()); i++) {
      if (await parts.count()) await parts.nth(i).click();
      await check(`${id} part ${i + 1}`);
      for (const [j, name] of (await page.locator('.names button').all()).entries()) { await name.click(); await check(`${id} part ${i + 1} name ${j + 1}`); }
    }
  }
  await go(page, 'quiz');
  for (let i = 0; i < 8; i++) {
    await check(`quiz ${i + 1}`);
    await page.locator('.options button').nth(i % 4).click();
    await check(`quiz ${i + 1} answered`);
    await page.getByRole('button', { name: /Next question|See my score/ }).click();
  }
  expect([...new Set(problems)]).toEqual([]);
});
