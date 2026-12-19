// Draws the Blood lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 9 Fig. 3.12a, Class 10 ch 5).
// Run: node tools/diagrams/blood.mjs  → lessons/blood/public/img/diff/*.svg
import { saver, label, text, RED, INK, BONE } from './kit.mjs';

/** A centred label above or below its leader line (the line never runs through the words). */
const mlabel = (x1, y1, x2, y2, t) => {
  const lines = t.split('|'), below = y2 > y1;
  const y0 = below ? y2 + 19 : y2 - 6 - (lines.length - 1) * 21;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2}" y="${y0}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x2}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};

const save = saver('blood');
const PURPLE = '#6b4e94', WBC = '#ece6f3', PLASMA = '#f6e3a1', MARROW = '#e7a284';

/** A red cell seen from above: a disc with a paler, thinner middle. */
const rbc = (x, y, r = 15) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${RED}" stroke="#8f231c" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="${r * 0.45}" fill="#e98a80"/>`;
const platelet = (x, y, k = 1) => `<path d="M${x - 6 * k} ${y - 2 * k} L${x - 2 * k} ${y - 6 * k} L${x + 5 * k} ${y - 4 * k} L${x + 6 * k} ${y + 2 * k} L${x + 1 * k} ${y + 6 * k} L${x - 5 * k} ${y + 4 * k}Z" fill="#9b6bb8" stroke="${PURPLE}" stroke-width="1"/>`;
const wbc = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${WBC}" stroke="${PURPLE}" stroke-width="2"/>` +
  `<path d="M${x - r * 0.4} ${y + r * 0.15} Q${x - r * 0.3} ${y - r * 0.4} ${x + r * 0.05} ${y - r * 0.32} Q${x + r * 0.42} ${y - r * 0.22} ${x + r * 0.38} ${y + r * 0.22}" fill="none" stroke="#7a4fa3" stroke-width="${r * 0.3}" stroke-linecap="round"/>`;

// 1. A red cell (face and side view) and a white cell, drawn to the same scale.
save('rbc', `
${rbc(120, 112, 56)}
<path d="M64 238 C64 222 88 220 100 228 C110 234 130 234 140 228 C152 220 176 222 176 238 C176 254 152 256 140 248 C130 242 110 242 100 248 C88 256 64 254 64 238Z" fill="${RED}" stroke="#8f231c" stroke-width="1.3"/>
${text(120, 34, 'From above', { size: 16, anchor: 'middle' })}${text(120, 288, 'From the side', { size: 16, anchor: 'middle' })}
${label(160, 78, 214, 58, 'Red: full of|haemoglobin')}
${label(124, 116, 214, 140, 'Thin middle,|no nucleus')}
${label(170, 236, 214, 232, 'Dented on|both sides')}`);
save('wbc', `
${wbc(130, 150, 82)}
${label(130, 104, 232, 64, 'Large nucleus,|in lobes')}
${label(196, 196, 232, 210, 'Larger cell,|no haemoglobin')}`);

// 2. Blood that has stood in a tube: a pale liquid layer (plasma) above the cells. One layer picked out.
const tube = (pick) => {
  const p = pick === 'plasma';
  return `
<g opacity="${p ? 1 : 0.3}"><rect x="34" y="44" width="48" height="110" fill="${PLASMA}"/></g>
<g opacity="${p ? 0.3 : 1}"><path d="M34 154 L82 154 L82 250 A24 24 0 0 1 34 250Z" fill="${RED}"/></g>
<path d="M30 24 L30 250 A28 28 0 0 0 86 250 L86 24" fill="none" stroke="${INK}" stroke-width="2.5"/>
<line x1="34" y1="154" x2="82" y2="154" stroke="${INK}" stroke-width="1.2"/>
${text(96, 80, 'Plasma', { size: 17, bold: p })}${text(96, 100, '55%', { size: 16 })}${text(96, 238, 'Cells', { size: 17, bold: !p })}${text(96, 258, '45%', { size: 16 })}
<line x1="82" y1="${p ? 44 : 154}" x2="196" y2="${p ? 70 : 90}" stroke="${INK}" stroke-width="1" stroke-dasharray="4 3"/>
<line x1="82" y1="${p ? 154 : 274}" x2="196" y2="${p ? 230 : 250}" stroke="${INK}" stroke-width="1" stroke-dasharray="4 3"/>`;
};
const zoom = (cx, cy, r, fill, inner) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}" stroke="${INK}" stroke-width="2"/>${inner}`;
save('plasma', `${tube('plasma')}
${zoom(282, 150, 92, PLASMA, [[240, 100, '#3f73c8'], [272, 84, '#7bb661'], [306, 96, '#d8473c'], [328, 112, '#8a8a8a'], [236, 208, '#7bb661'], [266, 224, '#d8473c'], [300, 222, '#3f73c8'], [330, 202, '#8a8a8a']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`).join(''))}
${text(282, 142, 'Watery liquid', { size: 17, anchor: 'middle' })}${text(282, 164, 'with dissolved', { size: 17, anchor: 'middle' })}${text(282, 186, 'food, salts, wastes', { size: 17, anchor: 'middle' })}`);
save('cells', `${tube('cells')}
${zoom(282, 170, 92, '#fbe3dd', `${rbc(236, 140)}${rbc(272, 116)}${rbc(312, 134)}${rbc(248, 196)}${rbc(300, 226)}${rbc(334, 192)}${wbc(290, 172, 20)}${platelet(222, 172)}${platelet(270, 236)}${platelet(338, 158)}`)}
${label(272, 116, 220, 44, 'Red cells', 'end')}
${label(304, 168, 392, 44, 'White cell', 'end')}
${label(270, 236, 240, 286, 'Platelet', 'end')}`);

// 3. Blood and bone: both connective tissues, one with a fluid matrix and one with a hard matrix.
save('blood', `
<rect x="20" y="104" width="360" height="92" fill="#fbe3dd"/>
<line x1="20" y1="104" x2="380" y2="104" stroke="${INK}" stroke-width="2"/><line x1="20" y1="196" x2="380" y2="196" stroke="${INK}" stroke-width="2"/>
${[[56, 128], [110, 168], [168, 126], [236, 172], [300, 128], [350, 170], [52, 174]].map(([x, y]) => rbc(x, y)).join('')}${wbc(250, 132, 16)}
${[[120, 124], [196, 174], [318, 176], [86, 148]].map(([x, y]) => platelet(x, y, 0.8)).join('')}
${label(140, 146, 150, 48, 'Fluid matrix (plasma)')}
${label(110, 168, 140, 250, 'Cells float in it')}`);
save('bone', `
<path d="M100 128 L300 128 C316 128 320 100 345 100 C372 100 380 130 368 150 C380 170 372 200 345 200 C320 200 316 172 300 172 L100 172 C84 172 80 200 55 200 C28 200 20 170 32 150 C20 130 28 100 55 100 C80 100 84 128 100 128Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<rect x="130" y="140" width="140" height="20" rx="8" fill="${MARROW}" stroke="${INK}" stroke-width="1.2"/>
${label(120, 132, 160, 52, 'Hard, rigid matrix|(calcium, phosphorus)')}
${label(220, 154, 170, 250, 'Bone marrow inside')}`);

// 4. Platelets plug a cut; a red cell is shown beside them for size.
save('platelets', `
<rect x="20" y="70" width="360" height="110" fill="#fbe3dd"/>
<path d="M20 70 L380 70" stroke="${INK}" stroke-width="2"/>
<path d="M20 180 L176 180 M224 180 L380 180" stroke="${INK}" stroke-width="2"/>
<path d="M176 180 L184 210 M224 180 L216 210" stroke="${INK}" stroke-width="2"/>
${[[188, 184], [200, 180], [212, 186], [194, 196], [206, 198], [200, 208], [184, 172], [216, 172]].map(([x, y]) => platelet(x, y, 1.2)).join('')}
${rbc(70, 120)}${rbc(300, 110)}${platelet(120, 104)}${platelet(250, 140)}
<path d="M182 212 Q200 232 218 212" fill="none" stroke="${RED}" stroke-width="2"/>
${label(212, 196, 244, 252, 'Platelets plug|the cut (clot)')}
${label(120, 104, 150, 30, 'Platelet: a tiny piece')}
${mlabel(70, 135, 70, 226, 'Red cell|(for size)')}`);
console.log('drew blood diagrams');
