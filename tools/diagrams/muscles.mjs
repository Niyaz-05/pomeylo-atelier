// Draws the Muscles lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT Class 9 figures (Figs. 3.13, 3.15; Class 7 Fig. 9.2).
// Run: node tools/diagrams/muscles.mjs  → lessons/muscles/public/img/diff/*.svg
import { saver, label, text, arrow, INK, MUSCLE, BONE, PALE } from './kit.mjs';

const save = saver('muscles');
const MEAT = '#d9776a', FIBRE = '#f1b3a4', NUC = '#6b4e94', BAND = '#f7f3e8', FOOD = '#c99a5b';

/** A centred label above or below its leader line (the line never runs through the words). */
const mlabel = (x1, y1, x2, y2, t) => {
  const lines = t.split('|'), below = y2 > y1;
  const y0 = below ? y2 + 19 : y2 - 6 - (lines.length - 1) * 21;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2}" y="${y0}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x2}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};

// 1. A voluntary muscle (biceps on the arm bones) and involuntary muscle (in the wall of the gut).
save('arm', `
<path d="M40 120 L210 150 L204 176 L36 146Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<circle cx="214" cy="166" r="16" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M222 150 L300 66 L318 80 L232 172Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M60 116 C90 70 170 70 220 104 C232 112 238 116 244 118 L240 128 C200 128 150 132 110 128 C84 126 66 124 60 116Z" fill="${MEAT}" stroke="${INK}" stroke-width="1.8"/>
<path d="M60 116 L44 120 M244 120 L256 112" stroke="${BAND}" stroke-width="5"/><path d="M60 116 L44 120 M244 120 L256 112" stroke="${INK}" stroke-width="1" opacity="0.5"/>
${arrow('M190 80 C230 40 280 36 300 40', INK, 2.5)}
${mlabel(150, 92, 120, 40, 'Biceps (on bones)')}
${label(250, 116, 300, 150, 'Tendon')}
${label(120, 140, 110, 236, 'Upper arm bone', 'start')}
${label(280, 100, 330, 236, 'Forearm', 'start').replace('x2="330"', 'x2="300"').replace(/x="335"/g, 'x="305"')}`);
save('gut', `
<rect x="20" y="104" width="360" height="92" fill="${PALE}"/>
<path d="M20 104 L150 104 C170 104 176 128 200 128 C224 128 230 104 250 104 L380 104" fill="none" stroke="${MUSCLE}" stroke-width="16"/>
<path d="M20 196 L150 196 C170 196 176 172 200 172 C224 172 230 196 250 196 L380 196" fill="none" stroke="${MUSCLE}" stroke-width="16"/>
<path d="M20 96 L150 96 C170 96 176 120 200 120 C224 120 230 96 250 96 L380 96 M20 112 L150 112 C170 112 176 136 200 136 C224 136 230 112 250 112 L380 112" fill="none" stroke="${INK}" stroke-width="1.5"/>
<path d="M20 204 L150 204 C170 204 176 180 200 180 C224 180 230 204 250 204 L380 204 M20 188 L150 188 C170 188 176 164 200 164 C224 164 230 188 250 188 L380 188" fill="none" stroke="${INK}" stroke-width="1.5"/>
<ellipse cx="290" cy="150" rx="34" ry="28" fill="${FOOD}" stroke="${INK}" stroke-width="1.5"/>
${arrow('M200 150 L246 150', INK, 2.5)}${arrow('M200 70 L200 116', INK, 2)}${arrow('M200 230 L200 184', INK, 2)}
${label(60, 104, 40, 40, 'Muscle in the gut wall')}
${label(290, 150, 300, 262, 'Food pushed on|without our control', 'end')}
${text(210, 74, 'Squeezes', { size: 17 })}`);

// 2. Muscle cells as seen under a microscope: striated (skeletal), smooth and cardiac.
const fibre = (y) => `<rect x="20" y="${y}" width="250" height="40" rx="8" fill="${FIBRE}" stroke="${INK}" stroke-width="1.5"/>` +
  Array.from({ length: 31 }, (_, i) => `<line x1="${30 + i * 8}" y1="${y + 2}" x2="${30 + i * 8}" y2="${y + 38}" stroke="#b5604f" stroke-width="${i % 2 ? 1 : 2.5}"/>`).join('') +
  [56, 140, 222].map((x, i) => `<ellipse cx="${x + i * 4}" cy="${y + 7}" rx="10" ry="4" fill="${NUC}"/>`).join('') +
  [96, 186].map((x) => `<ellipse cx="${x}" cy="${y + 33}" rx="10" ry="4" fill="${NUC}"/>`).join('');
save('skeletal', `${fibre(40)}${fibre(90)}${fibre(140)}
${label(144, 47, 284, 30, 'Many|nuclei')}
${label(240, 110, 284, 110, 'Light and|dark bands')}
${label(266, 170, 284, 190, 'Long, not|branched')}
${mlabel(140, 180, 140, 230, 'Long cylindrical fibres')}`);
const spindle = (x, y, w) => `<path d="M${x - w} ${y} Q${x} ${y - 20} ${x + w} ${y} Q${x} ${y + 20} ${x - w} ${y}Z" fill="${FIBRE}" stroke="${INK}" stroke-width="1.5"/><ellipse cx="${x}" cy="${y}" rx="11" ry="4.5" fill="${NUC}"/>`;
save('smooth', `${spindle(95, 60, 75)}${spindle(185, 86, 75)}${spindle(95, 112, 75)}${spindle(185, 138, 75)}${spindle(95, 164, 75)}${spindle(185, 190, 75)}
${label(185, 190, 284, 210, 'One|nucleus')}
${label(258, 86, 284, 60, 'Pointed|ends')}
${label(130, 116, 284, 138, 'No|stripes')}
${mlabel(120, 172, 130, 230, 'Spindle-shaped cells')}`);
const cardiacPath = 'M24 70 L262 70 M24 140 L262 140 M24 210 L262 210 M100 70 L136 140 M196 140 L226 210 M56 140 L84 210 M210 70 L240 140';
save('cardiac', `
<path d="${cardiacPath}" stroke="${INK}" stroke-width="34" stroke-linecap="round" fill="none"/>
<path d="${cardiacPath}" stroke="${FIBRE}" stroke-width="30" stroke-linecap="round" fill="none"/>
${[[56, 70], [170, 70], [110, 140], [250, 210], [150, 210], [246, 140]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="${NUC}"/>`).join('')}
${Array.from({ length: 12 }, (_, i) => [70, 140, 210].map((y) => `<line x1="${36 + i * 20}" y1="${y - 10}" x2="${36 + i * 20}" y2="${y + 10}" stroke="#c98b7c" stroke-width="1"/>`).join('')).join('')}
${label(118, 105, 284, 100, 'Branched')}
${label(246, 140, 284, 150, 'One|nucleus')}
${label(216, 216, 284, 236, 'Faint|stripes')}
${mlabel(150, 62, 150, 30, 'Cylindrical fibres that join up')}`);
console.log('drew muscles diagrams');
