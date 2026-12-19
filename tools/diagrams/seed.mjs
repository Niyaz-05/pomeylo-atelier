// Draws the Seed lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 10 Fig. 7.9 germination,
// Class 9 Fig. 11.11 pistil and 11.15 ovary to fruit, Class 6 Fig. 2.6 dicot and monocot seeds), not copies.
// Run from atelier/: node tools/diagrams/seed.mjs  → lessons/seed/public/img/diff/*.svg
import { saver, label, text, INK, LEAF } from './kit.mjs';

const save = saver('seed');
const OVARY = '#f6e0b8', COAT = '#c9925a', COTY = '#f3e1a6', ROOTC = '#f6efe2', POD = '#a8d48c';

// 1. Ovule (in the ovary) and seed (cut open).
save('ovule', `
<path d="M168 30 Q200 10 232 30 Q200 46 168 30Z" fill="#e9a3bd" stroke="${INK}" stroke-width="2"/>
<ellipse cx="200" cy="200" rx="80" ry="86" fill="${OVARY}" stroke="${INK}" stroke-width="2"/>
<rect x="192" y="34" width="16" height="84" fill="${OVARY}"/><path d="M192 36 L192 118 M208 36 L208 118" stroke="${INK}" stroke-width="1.8"/>
${[150, 200, 250].map((y, i) => `<line x1="160" y1="${y}" x2="186" y2="${y}" stroke="${INK}" stroke-width="1.5"/><ellipse cx="212" cy="${y}" rx="${i === 1 ? 28 : 22}" ry="${i === 1 ? 20 : 16}" fill="${i === 1 ? '#fff' : '#fdf6ea'}" stroke="${INK}" stroke-width="${i === 1 ? 2.4 : 1.4}"/><circle cx="220" cy="${y}" r="${i === 1 ? 6 : 4}" fill="#f2b6c9" stroke="${INK}"/>`).join('')}
${label(236, 194, 300, 150, 'Ovule')}
${label(222, 203, 300, 214, 'Egg cell')}
${label(128, 230, 100, 262, 'Ovary', 'end')}
${text(14, 40, 'Before fertilisation', { size: 17, bold: true })}`);
save('seed', `
<path d="M70 150 C70 60 200 40 290 80 C340 100 340 200 290 220 C200 260 70 240 70 150Z" fill="${COAT}" stroke="${INK}" stroke-width="2"/>
<path d="M84 150 C84 74 200 58 284 92 C326 110 326 190 284 208 C200 244 84 226 84 150Z" fill="${COTY}" stroke="${INK}" stroke-width="1.5"/>
<path d="M286 120 C304 132 306 168 286 182 C270 170 270 132 286 120Z" fill="#e8d07a" stroke="${INK}" stroke-width="1.5"/>
<path d="M286 182 C300 196 312 214 318 230" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M286 182 C300 196 312 214 318 230" fill="none" stroke="${ROOTC}" stroke-width="3.6" stroke-linecap="round"/>
<path d="M286 120 l-10 -14 M286 120 l10 -14" stroke="${LEAF}" stroke-width="3"/>
${label(150, 64, 150, 24, 'Tough seed coat', 'middle')}
${label(180, 160, 60, 270, 'Cotyledon (stored food)')}
${label(296, 140, 392, 72, 'Embryo', 'end')}
${text(392, 40, 'After fertilisation', { size: 17, bold: true, anchor: 'end' })}`);

// 2. Ovary (in the flower) and fruit (a pea pod opened), after Class 9 Fig. 11.15.
save('ovary', `
<rect x="70" y="140" width="14" height="40" fill="${POD}" stroke="${INK}" stroke-width="1.5"/>
<path d="M84 160 C120 120 260 120 300 150 C260 180 120 196 84 160Z" fill="${OVARY}" stroke="${INK}" stroke-width="2"/>
${[130, 170, 210, 250].map((x) => `<ellipse cx="${x}" cy="158" rx="9" ry="7" fill="#fff" stroke="${INK}" stroke-width="1.3"/>`).join('')}
<path d="M300 150 L350 120" stroke="${INK}" stroke-width="6"/><path d="M300 150 L350 120" stroke="${OVARY}" stroke-width="3.5"/>
<ellipse cx="356" cy="116" rx="14" ry="8" fill="#e9a3bd" stroke="${INK}" stroke-width="1.6" transform="rotate(-30 356 116)"/>
<path d="M84 150 Q60 100 110 70 Q120 120 96 154Z M84 170 Q60 220 110 250 Q120 200 96 166Z" fill="#f7c6d6" stroke="${INK}" stroke-width="1.5"/>
${label(250, 158, 270, 230, 'Ovules')}
${label(200, 136, 200, 60, 'Ovary', 'middle')}
${label(326, 135, 330, 70, 'Style')}
${label(100, 92, 60, 30, 'Petal')}`);
save('fruit', `
<rect x="70" y="140" width="14" height="40" fill="${POD}" stroke="${INK}" stroke-width="1.5"/>
<path d="M84 160 C120 104 300 100 340 140 C300 196 120 216 84 160Z" fill="${POD}" stroke="${INK}" stroke-width="2"/>
<path d="M96 160 C130 128 290 124 326 146 C290 176 130 188 96 160Z" fill="#e7f3dc" stroke="${INK}" stroke-width="1.3"/>
${[136, 180, 224, 268].map((x) => `<circle cx="${x}" cy="156" r="15" fill="#7bb661" stroke="${INK}" stroke-width="1.5"/><line x1="${x}" y1="141" x2="${x}" y2="132" stroke="${INK}" stroke-width="1.3"/>`).join('')}
<path d="M340 140 L362 124" stroke="#8a6a44" stroke-width="3"/>
${label(224, 160, 200, 250, 'Seeds (were ovules)', 'middle')}
${label(200, 118, 200, 50, 'Fruit wall (was ovary)', 'middle')}
${label(358, 127, 370, 200, 'Dried|style', 'end')}`);

// 3. Dicot seed (chickpea, opened) and monocot seed (maize), after Class 6 Fig. 2.6.
save('dicot-seed', `
<path d="M196 60 C120 40 60 90 66 160 C72 230 150 256 196 230Z" fill="${COTY}" stroke="${INK}" stroke-width="2"/>
<path d="M204 60 C280 40 340 90 334 160 C328 230 250 256 204 230Z" fill="${COTY}" stroke="${INK}" stroke-width="2"/>
<path d="M200 70 C210 90 210 130 200 150 C190 130 190 90 200 70Z" fill="#e8d07a" stroke="${INK}" stroke-width="1.5"/>
<path d="M200 150 L200 196" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M200 150 L200 196" stroke="${ROOTC}" stroke-width="3.5" stroke-linecap="round"/>
${label(110, 150, 40, 270, 'Cotyledon 1')}
${label(290, 150, 360, 270, 'Cotyledon 2', 'end')}
${label(204, 110, 290, 24, 'Embryo')}
${text(14, 30, 'Splits into two', { size: 17, bold: true })}`);
save('monocot-seed', `
<path d="M200 30 C270 40 300 120 290 190 C280 250 240 280 200 280 C160 280 120 250 110 190 C100 120 130 40 200 30Z" fill="#f3d36b" stroke="${INK}" stroke-width="2"/>
<path d="M170 170 C150 200 152 250 182 266 C206 256 212 210 196 172Z" fill="#fff6d6" stroke="${INK}" stroke-width="1.6"/>
<path d="M184 196 C196 210 196 236 186 250" fill="none" stroke="${LEAF}" stroke-width="5" stroke-linecap="round"/>
${label(166, 200, 300, 186, 'One thin|cotyledon')}
${label(188, 222, 310, 262, 'Embryo')}
${label(240, 100, 320, 70, 'Stored|food')}
${text(392, 30, 'Does not split', { size: 17, bold: true, anchor: 'end' })}`);

// 4. Plumule and radicle on a sprouting gram seed (after Class 10 Fig. 7.9): one drawing, either part picked out.
const sprout = (pick) => {
  const hi = (p) => (p === pick ? 1 : 0.3);
  return `
<ellipse cx="150" cy="160" rx="62" ry="50" fill="${COTY}" stroke="${INK}" stroke-width="2"/>
<ellipse cx="250" cy="160" rx="62" ry="50" fill="${COTY}" stroke="${INK}" stroke-width="2"/>
<g opacity="${hi('plumule')}"><path d="M200 140 L200 70" stroke="${LEAF}" stroke-width="6" stroke-linecap="round"/>
<path d="M200 74 Q176 46 168 60 Q180 76 200 74Z M200 74 Q224 46 232 60 Q220 76 200 74Z" fill="${LEAF}" stroke="${INK}" stroke-width="1.5"/></g>
<g opacity="${hi('radicle')}"><path d="M200 180 C204 220 196 250 204 290" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M200 180 C204 220 196 250 204 290" fill="none" stroke="${ROOTC}" stroke-width="6" stroke-linecap="round"/></g>
${label(130, 160, 60, 250, 'Cotyledon', 'middle')}`;
};
save('plumule', `${sprout('plumule')}
${label(226, 56, 260, 40, 'Plumule|(future shoot)')}
${text(14, 40, 'Grows up', { size: 17, bold: true })}`);
save('radicle', `${sprout('radicle')}
${label(204, 260, 270, 262, 'Radicle|(future root)')}
${text(14, 40, 'Grows down', { size: 17, bold: true })}`);
console.log('drew seed diagrams');
