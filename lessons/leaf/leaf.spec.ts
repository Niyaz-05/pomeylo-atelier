import { test, expect } from '@playwright/test';
import { layoutProblems, open, serious, settle } from '../../tests/e2e/helpers';

const SIZES = [
  { name: 'phone', width: 375, height: 812, touch: true },
  { name: 'laptop', width: 1536, height: 730, touch: false },
  { name: 'phone-landscape', width: 844, height: 390, touch: true },
  { name: 'tablet', width: 820, height: 1180, touch: true },
  { name: 'desktop', width: 1366, height: 768, touch: false },
  { name: 'wide', width: 1920, height: 1080, touch: false },
] as const;
const TABS = ['leaf', 'structure', 'food', 'microscope', 'compare', 'quiz'];

for (const size of SIZES) {
  test.describe(size.name, () => {
    test.use({ viewport: { width: size.width, height: size.height }, hasTouch: size.touch });
    test('every screen fills the window without scrolling the page', async ({ page }) => {
      const log = await open(page, 'leaf');
      for (const tab of TABS) {
        await page.locator(`nav a[href="#${tab}"]`).click();
        if (tab === 'leaf') { await expect.poll(() => page.locator('canvas').getAttribute('data-spots')).toBeTruthy(); await page.waitForTimeout(1200); }
        await settle(page);
        const app = (await page.locator('.app').boundingBox())!;
        expect(Math.round(app.width)).toBe(size.width);
        expect(Math.round(app.height)).toBe(size.height);
        expect(await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.scrollHeight])).toEqual([size.width, size.height]);
        const stage = (await page.locator('.stage').boundingBox())!;
        // An upright phone gives the panel more room so that it never needs scrolling.
        expect(stage.width * stage.height).toBeGreaterThan(size.width * size.height * (size.name === 'phone' ? 0.37 : 0.4));
        const nav = (await page.locator('nav').boundingBox())!;
        expect(nav.y + nav.height).toBeLessThanOrEqual(size.height + 1);
        await page.screenshot({ path: `docs/screenshots/leaf/${size.name}-${tab}.png` });
        expect.soft(await layoutProblems(page), `${size.name} ${tab}`).toEqual([]);
        if (tab === 'compare') {
          await page.getByRole('radio', { name: 'Inside' }).click();
          await settle(page);
          await page.screenshot({ path: `docs/screenshots/leaf/${size.name}-compare-inside.png` });
          expect.soft(await layoutProblems(page), `${size.name} inside`).toEqual([]);
          if (['laptop', 'desktop', 'wide'].includes(size.name)) expect.soft(await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight), `${size.name} panel scroll`).toBeLessThanOrEqual(1);
          await page.getByRole('radio', { name: 'Whole leaf' }).click();
        }
        if (tab === 'microscope') {
          for (const slide of await page.getByRole('tab').all()) {
            await slide.click();
            await settle(page);
            for (const pin of await page.locator('.pin').all()) {
              const b = (await pin.boundingBox())!;
              expect(b.x + b.width / 2).toBeGreaterThanOrEqual(stage.x);
              expect(b.x + b.width / 2).toBeLessThanOrEqual(stage.x + stage.width);
              expect(b.y + b.height / 2).toBeGreaterThanOrEqual(stage.y);
              expect(b.y + b.height / 2).toBeLessThanOrEqual(stage.y + stage.height);
            }
          }
          await page.getByRole('tab').first().click();
        }
      }
      expect(serious(log.errors)).toEqual([]);
      expect(log.external).toEqual([]);
    });
  });
}

test('the 3D leaf: tap a number, hold it to the light and back', async ({ page }) => {
  await open(page, 'leaf');
  const canvas = page.locator('canvas');
  await expect.poll(() => canvas.getAttribute('data-spots')).toBeTruthy();
  await page.waitForTimeout(1200);
  const [x, y] = (JSON.parse((await canvas.getAttribute('data-spots'))!) as number[][])[1]!;
  await canvas.click({ position: { x: x!, y: y! } });
  await expect(page.locator('.note')).toContainText('Midrib');
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-leaf-chosen.png' });
  const plain = await canvas.screenshot();
  await page.getByRole('button', { name: /Hold to the light: Off/ }).click();
  await expect(page.locator('.note')).toContainText('Tap a number');
  await expect(page.locator('.caption')).toContainText('veins stand out');
  await page.waitForTimeout(900);
  expect((await canvas.screenshot()).equals(plain)).toBe(false);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-leaf-light.png' });
  await page.getByRole('button', { name: 'Back to normal' }).click();
  await expect(page.getByRole('button', { name: /Hold to the light: Off/ })).toHaveAttribute('aria-pressed', 'false');
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + 40, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 20, box.y + box.height / 2, { steps: 12 });
  await page.mouse.up();
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-leaf-tilted.png' });
});

test('the 3D leaf: turn it over to the real underside and back', async ({ page }) => {
  await open(page, 'leaf');
  const canvas = page.locator('canvas');
  await expect.poll(() => canvas.getAttribute('data-spots')).toBeTruthy();
  await page.locator('.names button').nth(1).click();
  await page.getByRole('button', { name: /See underneath: Off/ }).click();
  await expect(page.locator('.note')).toContainText('Tap a number');
  await expect(page.locator('.caption')).toContainText('underside');
  await expect.poll(async () => Number(await canvas.getAttribute('data-turned'))).toBeGreaterThan(3.1);
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-leaf-under.png' });
  // The numbers are on this side too, and tapping one describes the underside.
  const [x, y] = (JSON.parse((await canvas.getAttribute('data-spots'))!) as number[][])[0]!;
  await canvas.click({ position: { x: x!, y: y! } });
  await expect(page.locator('.note')).toContainText('Underneath');
  await page.getByRole('button', { name: /Hold to the light: Off/ }).click();
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-leaf-under-light.png' });
  await page.getByRole('button', { name: 'Back to normal' }).click();
  await expect.poll(async () => Number(await canvas.getAttribute('data-turned'))).toBeLessThan(0.05);
  await expect(page.getByRole('button', { name: /See underneath: Off/ })).toHaveAttribute('aria-pressed', 'false');
});

test('pages are numbered, titled and lead to the next one', async ({ page }) => {
  await open(page, 'leaf');
  await expect(page.locator('nav b')).toHaveText(['1', '2', '3', '4', '5', '6']);
  for (const [i, title] of ['Parts of a leaf', 'Layers of a leaf', 'How a leaf makes food', 'Inside the leaf', 'Dicot and monocot leaves'].entries()) {
    await expect(page.locator('header h1')).toHaveText(title);
    await expect(page.locator('.goal')).toBeVisible();
    await page.locator('.next', { hasText: `Next: ${i + 2}.` }).click();
  }
  await expect(page.locator('header h1')).toHaveText('Check yourself');
});

test('food making: sliders change the rate, the stoma and the light', async ({ page }) => {
  await open(page, 'food');
  const rate = page.getByTestId('rate');
  expect(Number((await rate.textContent())!.replace('%', ''))).toBeGreaterThan(80);
  await page.getByRole('slider', { name: 'Sunlight' }).fill('0');
  await expect(rate).toHaveText('0%');
  await expect(page.locator('.meter')).toHaveAttribute('data-limit', 'night');
  await expect(page.locator('[data-flow="light"]')).toHaveCount(0);
  await expect(page.locator('[data-flow="sugar"]')).toHaveCount(0);
  await expect(page.getByTestId('shade')).toHaveAttribute('opacity', '0.62');
  await expect(page.locator('[data-tag="in"]')).toContainText('O₂ in');
  await settle(page);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-food-night.png' });
  await page.getByRole('slider', { name: 'Sunlight' }).fill('90');
  await page.getByRole('slider', { name: 'Water' }).fill('10');
  await expect(page.locator('.meter')).toHaveAttribute('data-limit', 'water');
  await expect(page.getByTestId('stoma')).toHaveAttribute('data-open', '0.00');
  await expect(page.getByTestId('stoma')).toContainText('Stoma closed');
});

test('food making: the challenges', async ({ page }) => {
  await open(page, 'food');
  const done = page.getByTestId('found').locator('li[data-done="true"]');
  for (const [i, name] of ['Sunlight', 'Carbon dioxide', 'Water'].entries()) {
    const slider = page.getByRole('slider', { name });
    const was = await slider.inputValue();
    await slider.fill('0');
    await expect(done).toHaveCount(i + 1);
    await slider.fill(was);
  }
  await expect(page.locator('.mission')).toContainText('All three can');
  await page.getByRole('button', { name: /show answer/ }).click();
  await expect(page.locator('.mission')).toContainText('wilting plant is short of water');
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-food-challenge.png' });
});

test('food making: the animation plays and pauses', async ({ page }) => {
  await open(page, 'food');
  const dot = page.locator('[data-flow="water"]').first();
  const where = () => dot.getAttribute('transform');
  const before = await where();
  await page.waitForTimeout(600);
  expect(await where()).not.toBe(before);
  await page.getByRole('button', { name: /Pause/ }).click();
  const stopped = await where();
  await page.waitForTimeout(500);
  expect(await where()).toBe(stopped);
});

test('microscope: every view, its plant, labels and zoom', async ({ page }) => {
  await open(page, 'microscope');
  const photo = page.locator('.photo');
  const views = [['Leaf slice', '×40', 'Privet'], ['Cells close up', '×400', 'Lilac'], ['Stoma and guard cells', '40× lens', 'Spiderwort'], ['Stomata, with scale', 'bar 0.1 mm', 'Lily'], ['Maize slice', 'bar 0.2 mm', 'Maize'], ['Living cells', '×400', 'water plant'], ['One chloroplast', '×12 000', 'Anemone']];
  for (const [i, [tab, mag, plant]] of views.entries()) {
    await page.getByRole('tab', { name: new RegExp(tab!) }).click();
    await expect(page.getByTestId('mag')).toHaveText(mag!);
    await expect(page.locator('.caption')).toContainText(plant!);
    await expect(page.locator('.caption')).toContainText(plant === 'Lilac' ? 'same kind of plant' : 'Different plant, same idea');
    if (/Lily|Maize|Anemone/.test(plant!)) await expect(page.getByTestId('scale-bar')).toBeVisible();
    else await expect(page.locator('.caption')).toContainText('No scale bar');
    await settle(page);
    await page.screenshot({ path: `docs/screenshots/leaf/desktop-slide-${i + 1}.png` });
    const stage = (await page.locator('.view').boundingBox())!;
    for (const pin of await page.locator('.pin').all()) {
      const b = (await pin.boundingBox())!;
      expect(b.x + b.width / 2).toBeGreaterThan(stage.x);
      expect(b.x + b.width / 2).toBeLessThan(stage.x + stage.width);
    }
    for (const [j, name] of (await page.locator('.names button').all()).entries()) {
      await name.click();
      // The whole picture stays, and the part is shown large in a circle joined to its place.
      await expect(page.locator('.lens p')).toContainText((await name.locator('span').textContent())!.replace(' *', ''));
      await expect.poll(async () => Number(await photo.getAttribute('data-zoom'))).toBeCloseTo(1, 1);
      await page.waitForTimeout(500);
      const lens = (await page.locator('.glass').boundingBox())!;
      expect(lens.x).toBeGreaterThanOrEqual(stage.x);
      expect(lens.x + lens.width).toBeLessThanOrEqual(stage.x + stage.width);
      expect(lens.y).toBeGreaterThanOrEqual(stage.y);
      expect(lens.y + lens.height).toBeLessThanOrEqual(stage.y + stage.height);
      if (j === 0) await page.screenshot({ path: `docs/screenshots/leaf/desktop-slide-${i + 1}-label.png` });
    }
    await page.getByRole('button', { name: 'Close the close-up' }).click();
    await expect(page.locator('.lens')).toHaveCount(0);
    for (const label of ['Zoom in', 'Zoom out', 'Show the whole picture']) await page.getByRole('button', { name: label }).click();
  }
  await expect(page.getByTestId('scale-bar')).toContainText('1 µm');
  await expect(page.locator('.names .star')).toHaveCount(4);
  await page.getByText('What does ×40 or ×400 mean?').click();
  await expect(page.locator('details p')).toBeVisible();
});

test('structure: layers pull apart, every part has a name, a job and a place', async ({ page }) => {
  const log = await open(page, 'structure');
  const canvas = page.locator('canvas');
  await expect.poll(() => canvas.getAttribute('data-spots')).toBeTruthy();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-structure.png' });
  await expect(page.locator('.names button')).toHaveCount(8);
  for (const [i, name] of ['Cuticle', 'Upper epidermis', 'Palisade cells', 'Spongy cells', 'Xylem', 'Phloem', 'Lower epidermis', 'Stoma'].entries()) {
    await page.locator('.names button').nth(i).click();
    await expect(page.locator('.note strong')).toHaveText(name);
    await page.waitForTimeout(350);
    if (i === 0) await expect(page.locator('.lens')).toHaveCount(0);
    else await expect(page.locator('.lens p')).toContainText('Real photo');
    if (i === 2 || i === 4 || i === 7) await page.screenshot({ path: `docs/screenshots/leaf/desktop-structure-${i + 1}.png` });
  }
  // Tapping a number on the model chooses that part.
  const [x, y] = (JSON.parse((await canvas.getAttribute('data-spots'))!) as number[][])[1]!;
  await page.locator('.names button').nth(7).click();
  await page.getByRole('button', { name: 'Close the close-up' }).click();
  await canvas.click({ position: { x: x!, y: y! } });
  await expect(page.locator('.note strong')).toHaveText('Upper epidermis');
  await page.getByRole('button', { name: /Layers apart: On/ }).click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-structure-whole.png' });
  expect(await layoutProblems(page)).toEqual([]);
  expect(serious(log.errors)).toEqual([]);
});

test('the 3D leaf: a chosen part is shown large in a circle', async ({ page }) => {
  await open(page, 'leaf');
  await expect.poll(() => page.locator('canvas').getAttribute('data-spots')).toBeTruthy();
  await page.waitForTimeout(1200);
  await page.locator('.names button').nth(2).click();
  await expect(page.locator('.lens p')).toContainText('Veins');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-leaf-lens.png' });
  await page.getByRole('button', { name: 'Close the close-up' }).click();
  await expect(page.locator('.note')).toContainText('Tap a number');
});

test('compare: same examples, both views, labelled slices', async ({ page }) => {
  await open(page, 'compare');
  await expect(page.locator('.differences')).toContainText('Lilac (shown)');
  await expect(page.locator('.differences')).toContainText('Grass (shown)');
  // Both whole leaves use one millimetre scale: the 262 mm grass is drawn 262/135 times as long as the lilac.
  await settle(page);
  const [lilac, grass] = await Promise.all((await page.locator('img.whole').all()).map(async (i) => (await i.boundingBox())!.height));
  expect(grass! / lilac!).toBeCloseTo(262 / 135, 1);
  await page.getByRole('radio', { name: 'Inside' }).click();
  await expect(page.locator('.differences').first()).toContainText('palisade and spongy');
  await expect(page.locator('.mark')).toHaveCount(9);
  await expect(page.locator('.differences .beyond')).toHaveCount(2);
  await expect(page.locator('.differences')).toHaveCount(2);
});

test('quiz: eight questions, a review with links, and the score survives revising', async ({ page }) => {
  await open(page, 'quiz');
  const picks = ['Side by side (parallel)', 'A stoma', 'Palisade layer', 'Nuclei', 'It stops', 'Close to save water', 'Store starch', 'Oxygen'];
  for (const [i, pick] of picks.entries()) {
    await settle(page);
    await expect(page.locator('.options button')).toHaveCount(4);
    await page.screenshot({ path: `docs/screenshots/leaf/desktop-quiz-${i + 1}.png` });
    await page.locator('.options button', { hasText: pick }).click();
    await expect(page.getByRole('status')).toBeVisible();
    await page.getByRole('button', { name: /Next question|See my score/ }).click();
  }
  await expect(page.getByRole('status')).toHaveText('You got 6 of 8');
  await expect(page.locator('.review li')).toHaveCount(8);
  await expect(page.locator('.review a')).toHaveCount(2);
  await page.screenshot({ path: 'docs/screenshots/leaf/desktop-quiz-score.png' });
  expect(await layoutProblems(page)).toEqual([]);
  await page.getByRole('link', { name: 'Revise: Microscope' }).click();
  await expect(page.locator('header h1')).toHaveText('Inside the leaf');
  await page.locator('nav a[href="#quiz"]').click();
  await expect(page.getByRole('status')).toHaveText('You got 6 of 8');
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByText('Question 1 of 8')).toBeVisible();
});

test('picture credits open and list every source', async ({ page }) => {
  await open(page, 'leaf');
  await page.getByRole('button', { name: 'Picture credits' }).click();
  await expect(page.getByRole('dialog').getByRole('listitem')).toHaveCount(12);
  await page.getByRole('button', { name: 'Close' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('without WebGL the leaf is shown as a photograph', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (get as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof get;
  });
  await page.goto('/#leaf');
  await expect(page.locator('.photo img')).toBeVisible();
});

test('phone: every part of every page fits without scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  const problems: string[] = [];
  const check = async (where: string) => {
    await page.waitForTimeout(550); // the picture glides to a chosen label
    const over = await page.locator('.panel').evaluate((p) => p.scrollHeight - p.clientHeight);
    if (over > 1) problems.push(`${where}: panel needs ${over}px of scrolling`);
    problems.push(...(await layoutProblems(page)).map((x) => `${where}: ${x}`));
  };
  const everyPart = async (where: string) => {
    const parts = page.locator('.parts button');
    for (let i = 0; i < Math.max(1, await parts.count()); i++) {
      if (await parts.count()) await parts.nth(i).click();
      await check(`${where} part ${i + 1}`);
      for (const [j, name] of (await page.locator('.names button').all()).entries()) { await name.click(); await check(`${where} label ${j + 1}`); }
    }
  };
  await open(page, 'leaf');
  await everyPart('leaf');
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-leaf-chosen.png' });
  await page.getByRole('button', { name: /See underneath/ }).click();
  await page.getByRole('button', { name: /Hold to the light/ }).click();
  await everyPart('leaf underneath, lit');
  await page.locator('nav a[href="#structure"]').click();
  await expect.poll(() => page.locator('canvas').getAttribute('data-spots')).toBeTruthy();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-structure.png' });
  await everyPart('structure');
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-structure-chosen.png' });
  await page.locator('nav a[href="#food"]').click();
  await everyPart('food');
  await page.locator('[data-part="Challenges"]').click();
  await page.getByRole('button', { name: /show answer/ }).click();
  await check('food answer');
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-food-challenge.png' });
  await page.locator('[data-part="Controls"]').click();
  for (const name of ['Sunlight', 'Water']) { await page.getByRole('slider', { name }).fill('0'); await check(`food no ${name}`); }
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-food-night.png' });
  await page.locator('nav a[href="#microscope"]').click();
  for (let i = 0; i < 7; i++) {
    await page.locator('[data-part="Views"]').click();
    await check('microscope views');
    if (i === 0) await page.screenshot({ path: 'docs/screenshots/leaf/phone-microscope-views.png' });
    await page.getByRole('tab').nth(i).click();
    await everyPart(`microscope ${i + 1}`);
  }
  await page.locator('[data-part="About"]').click();
  await page.getByText('What does ×40 or ×400 mean?').click();
  await check('microscope tip');
  await page.locator('nav a[href="#compare"]').click();
  await everyPart('compare whole');
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-compare.png' });
  await page.getByRole('radio', { name: 'Inside' }).click();
  await everyPart('compare inside');
  await page.screenshot({ path: 'docs/screenshots/leaf/phone-compare-inside.png' });
  await page.locator('nav a[href="#quiz"]').click();
  for (let i = 0; i < 8; i++) {
    await check(`quiz ${i + 1}`);
    await page.locator('.options button').nth(i % 4).click();
    await check(`quiz ${i + 1} answered`);
    if (i === 0) await page.screenshot({ path: 'docs/screenshots/leaf/phone-quiz-answered.png' });
    await page.getByRole('button', { name: /Next question|See my score/ }).click();
  }
  // The final review is a list of eight and is meant to be scrolled.
  expect([...new Set(problems)]).toEqual([]);
});
