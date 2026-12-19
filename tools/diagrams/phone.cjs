// Phone and sideways screenshots of a lesson's Differences page from a running dev server: node phone.cjs <port> <outdir>
const { chromium } = require('@playwright/test');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [name, w, h] of [['phone', 375, 812], ['side', 844, 390]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: name === 'phone' });
    await p.goto(`http://localhost:${process.argv[2]}/#differences`);
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${process.argv[3]}/${name}-1.png` });
    const q = p.locator('.numbers button');
    await q.nth((await q.count()) - 1).click();
    await p.waitForTimeout(700);
    await p.screenshot({ path: `${process.argv[3]}/${name}-last.png` });
    await p.close();
  }
  await b.close();
})();
