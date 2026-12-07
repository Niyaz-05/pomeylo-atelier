// Screenshots of the Heart lesson at in-between window sizes, from the running dev server (port in argv[2]).
const { chromium } = require('@playwright/test');
const out = process.argv[3];
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  for (const [w, h] of [[1100, 700], [1280, 720], [1536, 730]]) {
    const scroll = []; const page = await browser.newPage({ viewport: { width: w, height: h } });
    for (const id of ['heart', 'differences']) {
      await page.goto(`http://localhost:${process.argv[2]}/#${id}`);
      await page.waitForTimeout(id === 'heart' ? 5000 : 1500);
      await page.screenshot({ path: `${out}/${w}-${id}.png` });
    }
    await page.locator('.numbers button').nth(4).click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: `${out}/${w}-differences-5.png` });
    await page.getByRole('button', { name: 'Hide pictures' }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${out}/${w}-hidden.png` });
    await page.getByRole('button', { name: 'Show pictures' }).click();
    await page.locator('.versus .frame').nth(1).click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${out}/${w}-enlarged.png` });
    await page.close();
  }
  await browser.close();
})();
