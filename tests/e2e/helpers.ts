import { expect, type Page } from '@playwright/test';

export async function open(page: Page, tab = '') {
  const errors: string[] = [];
  const external: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost') && !/^(data|blob):/.test(r.url())) external.push(r.url()); });
  await page.goto(`/#${tab}`);
  await expect(page.locator(tab ? `.app[data-ready="true"][data-tab="${tab}"]` : '.app[data-ready="true"]')).toBeVisible({ timeout: 40_000 });
  return { errors, external };
}
/** Real problems only: three.js prints deprecation notices from inside the 3D libraries, and the Windows shader compiler notes rounding (X4122). */
export const serious = (errors: string[]) => errors.filter((e) => !/THREE\.Clock|deprecated|GPU stall|warning X4122/i.test(e));
export const settle = async (page: Page) => {
  await page.waitForFunction(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0));
  await page.waitForTimeout(900);
};

/** Text under 14px, controls under 44px, or anything spilling out of its box. */
export const layoutProblems = (page: Page) => page.evaluate(() => {
  const out: string[] = [];
  const shown = (el: Element) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden'; };
  for (const el of document.querySelectorAll('.app *')) {
    if (!shown(el) || el.closest('dialog')) continue;
    if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
    let px = parseFloat(getComputedStyle(el).fontSize);
    if (el instanceof SVGGraphicsElement) px *= el.getScreenCTM()!.a;
    if (px < 13.9) out.push(`small text ${px.toFixed(1)}: ${el.textContent!.trim().slice(0, 30)}`);
  }
  for (const el of document.querySelectorAll('.app button, .app a, .app summary, .app input')) {
    const r = el.getBoundingClientRect();
    if (shown(el) && !el.closest('dialog') && (r.width < 43.5 || r.height < 43.5)) out.push(`small target ${Math.round(r.width)}x${Math.round(r.height)}: ${el.textContent || el.getAttribute('aria-label')}`);
  }
  for (const el of document.querySelectorAll('header, nav, .panel, .caption, .key')) if (el.scrollWidth > el.clientWidth + 1) out.push(`overflow: ${el.tagName}.${el.className}`);
  // Words drawn on a picture must stay inside it and off one another.
  const words = [...document.querySelectorAll('.work text, .mark')];
  for (const el of words) {
    const r = el.getBoundingClientRect(), b = el.closest('.work, figure')!.getBoundingClientRect();
    if (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1) out.push(`outside picture: ${el.textContent}`);
  }
  words.forEach((a, i) => words.slice(i + 1).forEach((c) => {
    const p = a.getBoundingClientRect(), q = c.getBoundingClientRect();
    if (p.left < q.right - 2 && q.left < p.right - 2 && p.top < q.bottom - 2 && q.top < p.bottom - 2) out.push(`overlap: ${a.textContent} / ${c.textContent}`);
  }));
  return out;
});

