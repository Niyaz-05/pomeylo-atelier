import { test, expect, type Page } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';
import { PATH_PARTS } from './content';
import { TRACES } from './paths';

const shots = 'docs/screenshots/stem';
const model = async (page: Page) => {
  await expect.poll(() => page.locator('.stage canvas').getAttribute('data-spots'), { timeout: 30_000 }).toBeTruthy();
  await page.waitForTimeout(1500);
};
const shot = async (page: Page, name: string) => {
  await settle(page);
  await page.screenshot({ path: `${shots}/${name}.png` });
  expect.soft(await layoutProblems(page), name).toEqual([]);
};
const clean = (log: { errors: string[]; external: string[] }) => {
  expect(serious(log.errors)).toEqual([]);
  expect(log.external).toEqual([]);
};
const nameButton = (page: Page, i: number) => page.locator('.names button').nth(i);

test('tapping the see-through model chooses the part under the finger', async ({ page }) => {
  await open(page, 'stem');
  await model(page);
  const canvas = page.locator('.stage canvas');
  const box = (await canvas.boundingBox())!;
  const spots = JSON.parse((await canvas.getAttribute('data-spots'))!) as [number, number][];
  // The number of the root (the last part) is tapped on the picture itself.
  await page.mouse.click(box.x + spots[7]![0], box.y + spots[7]![1]);
  await expect(page.locator('.note strong')).toHaveText('Root');
  await page.mouse.click(box.x + spots[5]![0], box.y + spots[5]![1]);
  await expect(page.locator('.note strong')).toHaveText('Xylem');
  await expect(page.locator('.glass')).toBeVisible();
  await shot(page, 'stem-xylem');
});

test('paths: switches change what travels, and all three paths can be traced', async ({ page }) => {
  const log = await open(page, 'paths');
  await model(page);
  const journey = page.locator('.journey');
  const press = (group: string, name: string) => page.getByRole('group', { name: group }).getByRole('button', { name, exact: true }).click();
  const story = page.getByTestId('story');
  await expect(journey).toHaveAttribute('data-water', 'pull');
  await shot(page, 'paths-day-both');
  await press('Show', 'Water');
  await expect(journey).toHaveAttribute('data-up', 'false');
  await expect(page.getByRole('group', { name: 'Food to' }).getByRole('button', { name: 'Roots' })).toBeDisabled();
  await shot(page, 'paths-day-water');
  await press('Time', 'Night');
  await expect(journey).toHaveAttribute('data-water', 'push');
  await expect(story).toContainText('root pressure');
  await shot(page, 'paths-night-water');
  await press('Show', 'Food');
  await press('Food to', 'Roots');
  await expect(journey).toHaveAttribute('data-up', 'false');
  await expect(journey).toHaveAttribute('data-down', 'true');
  await shot(page, 'paths-food-roots');
  await press('Food to', 'Tip');
  await expect(journey).toHaveAttribute('data-down', 'false');
  await shot(page, 'paths-food-tip');
  // The beads move while playing.
  const before = await page.locator('.stage canvas').screenshot();
  await page.waitForTimeout(700);
  expect((await page.locator('.stage canvas').screenshot()).equals(before)).toBe(false);

  const trace = page.getByTestId('trace');
  await trace.getByRole('button', { name: 'Start' }).click();
  for (const [t, path] of TRACES.entries()) {
    await expect(trace).toHaveAttribute('data-trace', String(t));
    const wrong = PATH_PARTS.findIndex((p) => p.id !== path.stops[0]);
    await nameButton(page, wrong).click();
    await expect(trace.getByRole('status')).toContainText(`${PATH_PARTS[wrong]!.name} is not the next stop`);
    await expect(trace).toHaveAttribute('data-step', '0');
    for (const stop of path.stops) await nameButton(page, PATH_PARTS.findIndex((p) => p.id === stop)).click();
    await expect(trace.getByRole('status')).toContainText('whole path');
    if (t === 0) await shot(page, 'paths-traced');
    await trace.getByRole('button', { name: /Next path|Finish/ }).click();
  }
  await expect(trace.getByRole('status')).toContainText('All three traced');
  clean(log);
});

test('red water: the colour climbs the xylem, and the slice shows it only above the level reached', async ({ page }) => {
  const log = await open(page, 'dye');
  await model(page);
  const dye = page.getByTestId('dye');
  const time = page.getByRole('slider', { name: 'Time in red water' });
  const cut = page.getByRole('slider', { name: 'Cut height' });
  await shot(page, 'dye-start');
  await page.getByRole('button', { name: 'Food tubes' }).click();
  await time.fill('30');
  await cut.fill('85');
  await expect(dye).toHaveAttribute('data-red', 'false');
  await shot(page, 'dye-partway-high-cut');
  await cut.fill('40');
  await expect(dye).toHaveAttribute('data-red', 'true');
  await shot(page, 'dye-partway-low-cut');
  await time.fill('100');
  await expect(dye).toHaveAttribute('data-leaves', '1.00');
  await cut.fill('60');
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
  await expect(page.locator('.mission').getByRole('status')).toContainText('Not this time');
  await page.getByRole('button', { name: 'Water tubes' }).click();
  await expect(page.locator('.mission').getByRole('status')).toContainText('was right');
  await shot(page, 'dye-end');
  clean(log);
});

test('jobs: the shoot bends to the light or turns up, and the photos can be explored', async ({ page }) => {
  const log = await open(page, 'jobs');
  await model(page);
  const shoot = page.getByTestId('bend');
  const time = page.getByRole('slider', { name: 'Time passing' });
  await shot(page, 'bend-start');
  for (const [name, longer, file] of [['Left', 'right', 'left'], ['Right', 'left', 'right'], ['Pot on side', 'under', 'tipped'], ['Above', 'none', 'above']] as const) {
    await page.getByRole('group', { name: 'Light from' }).getByRole('button', { name, exact: true }).click();
    if (file === 'tipped') { await model(page); await shot(page, 'bend-tipped-start'); }
    await time.fill('100');
    await expect(shoot).toHaveAttribute('data-longer', longer);
    await page.waitForTimeout(700);
    await shot(page, `bend-${file}`);
  }
  await expect(page.getByTestId('found').locator('li[data-done="true"]')).toHaveCount(3);
  for (const [view, first] of [['Climb', 'Thin thread'], ['New plants', 'Sprouting bud']] as const) {
    await page.getByRole('radio', { name: view }).click();
    await nameButton(page, 0).click();
    await expect(page.locator('.note strong')).toHaveText(first);
    await expect(page.locator('.glass')).toBeVisible();
    await page.waitForTimeout(500);
    await shot(page, `jobs-${view === 'Climb' ? 'tendril' : 'potato'}`);
  }
  clean(log);
});

test('the working pages fit a phone, upright and sideways', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await open(page, 'paths');
  await model(page);
  await page.getByRole('button', { name: 'Trace it' }).click();
  await page.getByTestId('trace').getByRole('button', { name: 'Start' }).click();
  await shot(page, 'phone-paths-trace');
  await page.locator('nav a[href="#dye"]').click();
  await model(page);
  await page.getByRole('slider', { name: 'Time in red water' }).fill('100');
  await shot(page, 'phone-dye-end');
  await page.getByRole('button', { name: 'Guess', exact: true }).click();
  await page.getByRole('button', { name: 'All of it' }).click();
  await shot(page, 'phone-dye-guess');
  await page.locator('nav a[href="#jobs"]').click();
  await model(page);
  await page.getByRole('slider', { name: 'Time passing' }).fill('100');
  await shot(page, 'phone-bend-left');
  for (const [light, name] of [['Right', 'right'], ['Pot on side', 'tipped']] as const) {
    await page.getByRole('button', { name: light, exact: true }).click();
    await page.getByRole('slider', { name: 'Time passing' }).fill('100');
    await shot(page, `phone-bend-${name}`);
    expect(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight)).toBeLessThanOrEqual(1);
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await model(page);
  await shot(page, 'sideways-bend');
});
