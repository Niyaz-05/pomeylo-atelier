// Shared pieces for the "differentiate" diagrams: simple labelled line drawings in the NCERT style,
// drawn by us (never copied from the book). Each lesson has tools/diagrams/<lesson>.mjs using these.
// Rules: viewBox 400 x 300, labels at 19 units (readable when shown ~300px wide), nothing outside the box,
// no label crossing another, black outlines, red = oxygen-rich, blue = oxygen-poor. No caption inside:
// the page shows the name above the drawing.
import { mkdirSync, writeFileSync } from 'node:fs';

export const RED = '#d8473c', BLUE = '#3f73c8', INK = '#1a1a1a', MUSCLE = '#f4c9ae', PALE = '#fbeee4', LEAF = '#7bb661', LEAF_PALE = '#e3f1d6', BONE = '#f3ead8', NERVE = '#f2d66b';

export const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="${INK}">
<rect width="400" height="300" fill="#fff"/>
<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
${body}</svg>`;

/** A label: a leader line from the point (x1,y1) on the drawing to text at (x2,y2). Use | for a line break. anchor: start | middle | end. */
export const label = (x1, y1, x2, y2, text, anchor = 'start') => {
  const lines = text.split('|');
  const tx = x2 + (anchor === 'start' ? 5 : anchor === 'end' ? -5 : 0);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${tx}" y="${y2 + 6 - (lines.length - 1) * 10.5}" text-anchor="${anchor}">${lines.map((l, i) => `<tspan x="${tx}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};
/** Plain text with no leader line. */
export const text = (x, y, t, { size = 19, anchor = 'start', bold = false, color = INK } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" fill="${color}"${bold ? ' font-weight="bold"' : ''}>${t}</text>`;
/** A path with an arrow head at its end. */
export const arrow = (d, color = INK, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" marker-end="url(#ar)" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Returns save(name, body): writes lessons/<lesson>/public/img/diff/<name>.svg. */
export function saver(lesson) {
  const out = `lessons/${lesson}/public/img/diff`;
  mkdirSync(out, { recursive: true });
  return (name, body) => writeFileSync(`${out}/${name}.svg`, svg(body));
}
