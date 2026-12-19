// Draws the Eye lesson's "differentiate" diagrams: simple labelled line drawings, the way a student draws them
// in an exam. Our own drawings, made after NCERT Class 10 Figs. 10.1, 10.2 and 10.3, not copies of them.
// Run: node tools/diagrams/eye.mjs  → lessons/eye/public/img/diff/*.svg
import { saver, label, text, arrow, INK, RED, MUSCLE } from './kit.mjs';

const save = saver('eye');
const RAY = '#1f8fd6', LENS = '#cfe6f3', RETINA = '#d8473c';

/** A small eye seen from the side, light coming from the left. lens: 'thin' | 'thick'. */
const eyeball = (cx, cy, r, lens = 'mid') => {
  const ry = r * 0.42, rx = lens === 'thick' ? r * 0.16 : lens === 'thin' ? r * 0.07 : r * 0.11;
  const lx = cx - r * 0.62;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbfaf7" stroke="${INK}" stroke-width="2"/>
<path d="M${cx - r * 0.86} ${cy - r * 0.5} Q${cx - r * 1.14} ${cy} ${cx - r * 0.86} ${cy + r * 0.5}" fill="${LENS}" stroke="${INK}" stroke-width="1.6"/>
<path d="M${cx + r * 0.5} ${cy - r * 0.86} A${r} ${r} 0 0 1 ${cx + r * 0.5} ${cy + r * 0.86}" fill="none" stroke="${RETINA}" stroke-width="4"/>
<ellipse cx="${lx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${LENS}" stroke="${INK}" stroke-width="1.6"/>`;
};
const line = (pts, dashed = false) => `<polyline points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${RAY}" stroke-width="2"${dashed ? ' stroke-dasharray="5 4"' : ''}/>`;
const concave = (x, cy, h) => `<path d="M${x - 9} ${cy - h} L${x + 9} ${cy - h} Q${x + 2} ${cy} ${x + 9} ${cy + h} L${x - 9} ${cy + h} Q${x - 2} ${cy} ${x - 9} ${cy - h}Z" fill="${LENS}" stroke="${INK}" stroke-width="1.6"/>`;
const convex = (x, cy, h) => `<path d="M${x} ${cy - h} Q${x + 18} ${cy} ${x} ${cy + h} Q${x - 18} ${cy} ${x} ${cy - h}Z" fill="${LENS}" stroke="${INK}" stroke-width="1.6"/>`;
const dot = (x, y, c = RED) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${c}"/>`;

// 1. Myopia and hypermetropia: the defect (top) and its correction (bottom).
const E = 300, R = 50, LX = E - R * 0.62, RET = E + R;
{
  const y1 = 80, y2 = 222, d = 14;
  save('myopia', `${eyeball(E, y1, R)}${eyeball(E, y2, R)}
${[-d, d].map((s) => line([[20, y1 + s], [LX, y1 + s], [318, y1], [RET - 4, y1 - s * 0.7]])).join('')}${line([[20, y1], [RET, y1]])}${dot(318, y1)}
${concave(170, y2, 30)}
${[-d, d].map((s) => line([[20, y2 + s], [170, y2 + s], [LX, y2 + s * 1.5], [RET, y2]])).join('')}${line([[20, y2], [RET, y2]])}${dot(RET, y2)}
${text(10, 22, 'Far object: rays parallel', { size: 17 })}
${label(318, y1, 300, 146, 'Image in front of retina', 'end')}
${label(170, y2 - 30, 134, y2 - 50, 'Concave lens', 'end')}
${label(RET, y2, 360, 288, 'Image on retina', 'end')}`);
}
{
  const y1 = 80, y2 = 222, d = 18, N = 46;
  save('hypermetropia', `${eyeball(E, y1, R)}${eyeball(E, y2, R)}
${[-d, d].map((s) => line([[N, y1], [LX, y1 + s], [RET, y1 + s * 0.22]]) + line([[RET, y1 + s * 0.22], [392, y1]], true)).join('')}${line([[N, y1], [RET, y1]])}${line([[RET, y1], [392, y1]], true)}${dot(392, y1)}${dot(N, y1, INK)}
${convex(170, y2, 30)}
${[-d, d].map((s) => line([[N, y2], [170, y2 + s * 0.9], [LX, y2 + s], [RET, y2]])).join('')}${line([[N, y2], [RET, y2]])}${dot(RET, y2)}${dot(N, y2, INK)}
${text(N, y1 - 14, 'N', { anchor: 'middle', bold: true })}${text(N, y2 - 14, 'N', { anchor: 'middle', bold: true })}
${text(10, 22, 'Near object N: rays spread', { size: 17 })}
${label(392, y1, 380, 146, 'Image behind retina', 'end')}
${label(170, y2 - 30, 134, y2 - 50, 'Convex lens', 'end')}
${label(RET, y2, 360, 288, 'Image on retina', 'end')}`);
}

// 2. Near point and far point: the eye lens thick and thin.
const big = (lens, muscle) => {
  const cx = 290, cy = 140, r = 80, lx = cx - r * 0.62;
  return `${eyeball(cx, cy, r, lens)}
<path d="M${lx - 6} ${cy - r * 0.42} L${lx - 4} ${cy - r * 0.72} L${lx + 10} ${cy - r * 0.76} L${lx + 8} ${cy - r * 0.42}Z M${lx - 6} ${cy + r * 0.42} L${lx - 4} ${cy + r * 0.72} L${lx + 10} ${cy + r * 0.76} L${lx + 8} ${cy + r * 0.42}Z" fill="${muscle ? '#d9776a' : MUSCLE}" stroke="${INK}" stroke-width="1.2"/>`;
};
{
  const cx = 290, cy = 140, r = 80, lx = cx - r * 0.62;
  save('near', `${big('thick', true)}
${arrow('M60 160 L60 112', INK, 3)}
${[-28, 0, 28].map((s) => line([[60, 128], [lx, cy + s], [cx + r, cy + 12 - s * 0.15]])).join('')}
${label(240, 106, 200, 40, 'Lens thick', 'end')}
${label(lx + 6, cy + 62, 150, 236, 'Ciliary muscles|contract', 'end')}
${text(16, 180, 'Object at', { size: 18 })}${text(16, 200, '25 cm', { size: 18, bold: true })}
${text(16, 286, 'Near point', { size: 18 })}`);
  save('far', `${big('thin', false)}
${[-24, 0, 24].map((s) => line([[14, cy + s], [lx, cy + s], [cx + r, cy]])).join('')}
${label(238, 112, 200, 40, 'Lens thin', 'end')}
${label(lx + 6, cy + 62, 150, 236, 'Ciliary muscles|relaxed', 'end')}
${text(16, 96, 'From very far', { size: 18 })}
${text(16, 286, 'Far point: infinity', { size: 18 })}`);
}

// 3. Cornea and eye lens in the whole eye (after Fig. 10.1).
const whole = (pick) => {
  const cx = 250, cy = 150, r = 100, o = (p) => (pick === p ? 1 : 0.35);
  const lx = cx - 62;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbfaf7" stroke="${INK}" stroke-width="2"/>
<path d="M${cx + 50} ${cy - 86} A${r} ${r} 0 0 1 ${cx + 50} ${cy + 86}" fill="none" stroke="${RETINA}" stroke-width="5"/>
<path d="M${cx + r} ${cy - 12} L${cx + r + 40} ${cy - 14} L${cx + r + 40} ${cy + 14} L${cx + r} ${cy + 12}Z" fill="#f2d66b" stroke="${INK}" stroke-width="1.6"/>
<g opacity="${o('cornea')}"><path d="M${cx - 86} ${cy - 50} Q${cx - 128} ${cy} ${cx - 86} ${cy + 50}" fill="${LENS}" stroke="${INK}" stroke-width="${pick === 'cornea' ? 3 : 1.6}"/></g>
<path d="M${cx - 80} ${cy - 56} L${cx - 76} ${cy - 22} M${cx - 80} ${cy + 56} L${cx - 76} ${cy + 22}" stroke="#6b4a26" stroke-width="6"/>
<g opacity="${o('lens')}"><ellipse cx="${lx}" cy="${cy}" rx="14" ry="36" fill="${LENS}" stroke="${INK}" stroke-width="${pick === 'lens' ? 3 : 1.6}"/>
<path d="M${lx - 4} ${cy - 36} L${lx - 2} ${cy - 66} L${lx + 12} ${cy - 70} L${lx + 10} ${cy - 34}Z M${lx - 4} ${cy + 36} L${lx - 2} ${cy + 66} L${lx + 12} ${cy + 70} L${lx + 10} ${cy + 34}Z" fill="#d9776a" stroke="${INK}" stroke-width="1.2"/></g>`;
};
save('cornea', `${whole('cornea')}
<line x1="138" y1="122" x2="84" y2="76" stroke="${INK}" stroke-width="1.2"/><circle cx="138" cy="122" r="2.2"/>${text(12, 40, 'Cornea: clear')}${text(12, 62, 'front bulge')}
${text(16, 258, 'Most bending of', { size: 18 })}${text(16, 280, 'light happens here', { size: 18 })}
${label(350, 100, 384, 50, 'Retina', 'end')}`);
save('lens', `${whole('lens')}
${label(196, 150, 120, 40, 'Eye lens', 'end')}
${label(196, 216, 130, 270, 'Ciliary|muscles', 'end')}
${text(268, 268, 'Fine adjustment', { size: 18 })}${text(268, 290, 'of focus', { size: 18 })}`);

// 4. Iris and pupil, seen from the front.
const front = (cx, cy, r, pupil, pick) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fbfaf7" stroke="${INK}" stroke-width="2"/>
<circle cx="${cx}" cy="${cy}" r="${r * 0.55}" fill="#8a6136" stroke="${INK}" stroke-width="${pick === 'iris' ? 3 : 1.5}" opacity="${pick === 'pupil' ? 0.55 : 1}"/>
${Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return `<line x1="${cx + Math.cos(a) * pupil}" y1="${cy + Math.sin(a) * pupil}" x2="${cx + Math.cos(a) * r * 0.53}" y2="${cy + Math.sin(a) * r * 0.53}" stroke="#5e3f1f" stroke-width="1"/>`; }).join('')}
<circle cx="${cx}" cy="${cy}" r="${pupil}" fill="#111" stroke="${pick === 'pupil' ? '#f2b400' : INK}" stroke-width="${pick === 'pupil' ? 3 : 1}"/>`;
save('iris', `${front(150, 150, 120, 26, 'iris')}
${label(200, 110, 250, 40, 'Iris: dark|muscular ring')}
${label(150, 150, 290, 170, 'Pupil')}
${text(286, 238, 'Changes the', { size: 18 })}${text(286, 260, 'pupil’s size', { size: 18 })}`);
save('pupil', `${front(100, 130, 80, 12, 'pupil')}${front(300, 130, 80, 32, 'pupil')}
${text(100, 246, 'Bright light:', { anchor: 'middle', size: 18 })}${text(100, 268, 'small pupil', { anchor: 'middle', size: 18, bold: true })}
${text(300, 246, 'Dim light:', { anchor: 'middle', size: 18 })}${text(300, 268, 'large pupil', { anchor: 'middle', size: 18, bold: true })}
${text(200, 30, 'Pupil = the opening', { anchor: 'middle', size: 18 })}`);
console.log('drew eye diagrams');
