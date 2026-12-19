// Draws the Hormones lesson's "differentiate" diagrams: simple labelled line drawings, the way a student draws them
// in an exam. Our own drawings, made after the ideas of NCERT Class 10 Ch. 6 (Figs. 6.1, 6.5, 6.7), not copies.
// Run: node tools/diagrams/hormones.mjs  → lessons/hormones/public/img/diff/*.svg
import { saver, label, text, arrow, INK, RED, BLUE, MUSCLE, PALE, NERVE, LEAF, LEAF_PALE } from './kit.mjs';

const save = saver('hormones');
const GOLD = '#d9a400', GLAND = '#f3c7a4', VESSEL = '#f7d6d0';
/** A leader line from (x1,y1) to (x2,y2) and separate text lines at (tx,ty). */
const tag = (x1, y1, x2, y2, tx, ty, t, anchor = 'start') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` + t.split('|').map((l, i) => text(tx, ty + i * 21, l, { anchor })).join('');
const dots = (pts, c = GOLD, r = 4) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#8a6a00" stroke-width="0.8"/>`).join('');

// 1. Nervous and hormonal control.
const nrn = (x, y, len) => `<circle cx="${x}" cy="${y}" r="13" fill="${PALE}" stroke="${INK}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="4" fill="#9b6a4a"/>
<path d="M${x - 13} ${y} l-16 -10 M${x - 13} ${y} l-16 10 M${x - 8} ${y - 10} l-8 -14" stroke="#c9852c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<rect x="${x + 13}" y="${y - 3}" width="${len}" height="6" fill="${NERVE}" stroke="${INK}" stroke-width="1"/>`;
save('nervous', `${nrn(46, 110, 104)}${nrn(196, 110, 70)}
<path d="M280 70 C330 66 380 80 384 110 C380 140 330 154 280 150 C270 130 270 90 280 70Z" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.8"/>
<path d="M296 88 L370 92 M292 110 L376 110 M296 132 L370 128" stroke="#d99a7a" stroke-width="1.2"/>
${arrow('M40 168 L270 168', RED, 3)}
${text(40, 196, 'Electrical impulse along nerves', { size: 18, color: RED })}
${label(166, 110, 176, 56, 'Synapse')}
${label(330, 140, 340, 210, 'Muscle', 'end')}
${text(20, 252, 'Fast; reaches only the', { size: 18 })}${text(20, 274, 'cells the nerve joins', { size: 18 })}`);
save('hormonal', `<path d="M10 150 L390 150 M10 190 L390 190" stroke="${INK}" stroke-width="2"/><rect x="10" y="150" width="380" height="40" fill="${VESSEL}"/>
<path d="M10 150 L390 150 M10 190 L390 190" stroke="${INK}" stroke-width="2"/>
<path d="M36 70 C30 50 60 36 80 46 C100 56 98 84 82 96 C66 106 42 96 36 70Z" fill="${GLAND}" stroke="${INK}" stroke-width="1.8"/>
${arrow('M62 100 L62 146', GOLD, 3)}
${dots([[96, 164], [140, 176], [184, 162], [228, 174], [272, 166], [318, 178], [356, 164]])}
${arrow('M150 150 L150 106', GOLD, 2.5)}${arrow('M250 150 L250 106', GOLD, 2.5)}${arrow('M210 190 L210 232', GOLD, 2.5)}${arrow('M330 190 L330 232', GOLD, 2.5)}
${text(150, 98, 'Heart', { anchor: 'middle', size: 18 })}${text(250, 98, 'Lungs', { anchor: 'middle', size: 18 })}${text(210, 254, 'Muscles', { anchor: 'middle', size: 18 })}${text(330, 254, 'Skin', { anchor: 'middle', size: 18 })}
${label(82, 50, 112, 30, 'Gland (adrenal)')}
${tag(96, 176, 84, 212, 20, 232, 'Hormone|in blood')}
${text(20, 290, 'Slower; reaches all cells', { size: 18 })}`);

// 2. Endocrine and exocrine glands.
const cells = (cx, cy, n, r) => Array.from({ length: n }, (_, i) => {
  const a = (i / n) * Math.PI * 2, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
  return `<circle cx="${x}" cy="${y}" r="16" fill="${GLAND}" stroke="${INK}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4" fill="#9b6a4a"/>`;
}).join('');
save('endocrine', `<path d="M40 40 C160 20 240 30 360 60" fill="none" stroke="${INK}" stroke-width="26"/><path d="M40 40 C160 20 240 30 360 60" fill="none" stroke="${VESSEL}" stroke-width="22"/>
${cells(170, 150, 8, 40)}${cells(170, 150, 1, 0)}
${arrow('M200 112 L230 56', GOLD, 3)}${arrow('M140 112 L120 48', GOLD, 3)}
${dots([[230, 40], [120, 34], [300, 50]])}
${tag(330, 56, 330, 78, 276, 96, 'Blood vessel')}
${label(206, 168, 260, 190, 'Gland cells')}
${text(20, 250, 'No duct: hormone goes', { size: 18 })}${text(20, 272, 'straight into the blood', { size: 18 })}`);
save('exocrine', `${cells(110, 110, 8, 40)}
<path d="M140 140 L170 170 L300 170 L300 186 L164 186 L132 154Z" fill="#fff8e6" stroke="${INK}" stroke-width="1.6"/>
<rect x="300" y="120" width="80" height="120" fill="#f6efe6" stroke="${INK}" stroke-width="1.6"/>
${dots([[190, 178], [230, 178], [270, 178], [330, 196], [350, 214]], BLUE, 3.5)}
${label(240, 178, 236, 226, 'Duct (tube)', 'end')}
${tag(346, 150, 342, 112, 340, 100, 'Into the gut', 'middle')}
${label(146, 98, 196, 70, 'Gland cells')}
${text(20, 262, 'Juice with enzymes flows out', { size: 18 })}${text(20, 284, 'through a duct', { size: 18 })}`);

// 3. Auxin and abscisic acid.
const pot = `<path d="M130 240 L270 240 L258 292 L142 292Z" fill="#d9a07a" stroke="${INK}" stroke-width="1.8"/><rect x="124" y="232" width="152" height="12" fill="#c98a62" stroke="${INK}" stroke-width="1.5"/>`;
save('auxin', `${pot}
<path d="M196 232 C196 170 206 120 250 84" fill="none" stroke="#4d7a3a" stroke-width="6" stroke-linecap="round"/>
<path d="M200 186 C176 176 160 180 150 194 C170 200 186 196 200 186Z M204 150 C230 132 248 140 256 154 C236 160 218 158 204 150Z" fill="${LEAF}" stroke="#4d7a3a" stroke-width="1.2"/>
${dots([[190, 150], [194, 130], [204, 112], [218, 98]], GOLD, 3.5)}
<g stroke="#f2b400" stroke-width="3">${[60, 90, 120].map((y) => `<line x1="390" y1="${y}" x2="330" y2="${y}"/>`).join('')}</g>${arrow('M346 150 L300 150', '#f2b400', 3)}
${text(334, 46, 'Light', { size: 18 })}
${label(188, 140, 124, 140, 'Auxin on|shady side', 'end')}
${label(250, 86, 260, 34, 'Shoot bends to light', 'end')}
${text(16, 270, 'Promotes', { size: 18 })}${text(16, 290, 'growth', { size: 18 })}`);
save('abscisic', `${pot}
<path d="M200 232 L200 120" stroke="#4d7a3a" stroke-width="6" stroke-linecap="round"/>
<path d="M200 140 C180 150 166 176 160 204 C176 190 192 168 200 140Z M200 140 C220 150 234 176 240 204 C224 190 208 168 200 140Z M200 180 C186 190 176 212 172 230 C186 218 196 200 200 180Z M200 180 C214 190 224 212 228 230 C214 218 204 200 200 180Z" fill="#b5c27a" stroke="#6c7a3a" stroke-width="1.2"/>
${dots([[200, 160], [200, 196], [196, 128]], GOLD, 3.5)}
${label(238, 200, 270, 200, 'Leaves wilt')}${label(201, 160, 262, 134, 'Abscisic acid')}
${label(200, 120, 250, 70, 'Growth stops')}
${text(16, 270, 'Inhibits', { size: 18 })}${text(16, 290, 'growth', { size: 18 })}`);

// 4. Plant hormones and animal hormones.
save('plant-hormone', `${pot}
<path d="M200 232 L200 50" stroke="#4d7a3a" stroke-width="6" stroke-linecap="round"/>
<path d="M200 100 C178 92 160 96 150 110 C170 116 186 112 200 100Z M200 150 C222 142 240 146 250 160 C230 166 214 162 200 150Z M200 196 C178 188 160 192 150 206 C170 212 186 208 200 196Z" fill="${LEAF}" stroke="#4d7a3a" stroke-width="1.2"/>
<circle cx="200" cy="50" r="9" fill="${GOLD}" stroke="#8a6a00"/>
${dots([[206, 82], [194, 114], [206, 146], [194, 178]], GOLD, 3.5)}${arrow('M226 70 L226 190', GOLD, 2.5)}
${label(206, 50, 252, 34, 'Made at the|shoot tip')}
${label(229, 150, 262, 130, 'Diffuses to|where it acts')}
${text(16, 262, 'No glands,', { size: 18 })}${text(16, 284, 'no blood', { size: 18 })}`);
save('animal-hormone', `<rect x="10" y="150" width="380" height="40" fill="${VESSEL}"/><path d="M10 150 L390 150 M10 190 L390 190" stroke="${INK}" stroke-width="2"/>
<path d="M30 92 C40 70 110 66 140 80 C150 88 140 104 118 104 C90 104 60 112 40 108 C28 104 26 98 30 92Z" fill="${GLAND}" stroke="${INK}" stroke-width="1.8"/>
${arrow('M86 108 L86 146', GOLD, 3)}
${dots([[120, 170], [170, 164], [220, 176], [270, 166]])}
<g>${[300, 336, 372].map((x) => `<path d="M${x - 16} 214 L${x - 6} 200 L${x + 12} 202 L${x + 16} 220 L${x + 4} 236 L${x - 14} 232Z" fill="${PALE}" stroke="${INK}" stroke-width="1.2"/>`).join('')}</g>
${arrow('M300 190 L300 204', GOLD, 2.5)}${arrow('M336 190 L336 202', GOLD, 2.5)}
${label(120, 80, 160, 50, 'Pancreas (gland)')}
${label(170, 164, 150, 236, 'Insulin in blood', 'end')}
${label(372, 232, 380, 270, 'Body cells', 'end')}`);
console.log('drew hormones diagrams');
