// Draws the Root lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 6 Fig. 2.5 types of roots,
// Class 10 Fig. 5.12 and Fig. 6.6), not copies of them.
// Run from atelier/: node tools/diagrams/root.mjs  → lessons/root/public/img/diff/*.svg
import { saver, label, text, arrow, INK, LEAF, LEAF_PALE, BLUE } from './kit.mjs';

const save = saver('root');
const SOIL = '#f3e6d3', ROOT = '#f6efe2', ROOTLINE = '#8a6a44', STEM = '#cfe5bd';
const leafShape = (x, y, dx, dy) => { // a simple leaf from (x,y) pointing along (dx,dy)
  const len = Math.hypot(dx, dy), nx = -dy / len * 14, ny = dx / len * 14;
  return `<path d="M${x} ${y} Q${x + dx / 2 + nx} ${y + dy / 2 + ny} ${x + dx} ${y + dy} Q${x + dx / 2 - nx} ${y + dy / 2 - ny} ${x} ${y}Z" fill="${LEAF}" fill-opacity="0.6" stroke="${INK}" stroke-width="1.5"/><path d="M${x} ${y} L${x + dx * 0.9} ${y + dy * 0.9}" stroke="#3d7a2a" stroke-width="1"/>`;
};
const hairs = (x, y1, y2, w) => { const out = []; for (let y = y1; y <= y2; y += 7) out.push(`M${x - w} ${y} l-11 ${3} M${x + w} ${y} l11 ${3}`); return `<path d="${out.join(' ')}" stroke="${ROOTLINE}" stroke-width="1.1"/>`; };

// 1. Root and stem.
save('root', `
<rect x="0" y="40" width="400" height="260" fill="${SOIL}"/><line x1="0" y1="40" x2="400" y2="40" stroke="${ROOTLINE}" stroke-width="2"/>
<rect x="141" y="4" width="18" height="36" fill="${STEM}" stroke="${INK}" stroke-width="1.5"/>
<path d="M144 82 Q116 96 88 128 M156 100 Q186 112 214 140 M146 136 Q122 150 100 180 M154 156 Q176 168 198 194" fill="none" stroke="${ROOTLINE}" stroke-width="3" stroke-linecap="round"/>
<path d="M141 40 C141 120 146 210 150 280 C154 210 159 120 159 40Z" fill="${ROOT}" stroke="${INK}" stroke-width="1.8"/>
${hairs(150, 200, 250, 3.5)}
<path d="M146 266 Q150 284 154 266" fill="#d9c3a0" stroke="${INK}" stroke-width="1"/>
${label(206, 133, 250, 120, 'Side root')}
${label(162, 226, 250, 214, 'Root hairs')}
${label(152, 276, 250, 272, 'Root tip')}
${text(250, 70, 'No nodes,', { size: 17 })}${text(250, 90, 'no leaves, no buds', { size: 17 })}
${arrow('M52 140 L52 236', INK, 3)}${text(16, 272, 'Grows down', { size: 17 })}`);
save('stem', `
<rect x="141" y="30" width="18" height="270" fill="${STEM}" stroke="${INK}" stroke-width="1.5"/>
<path d="M141 32 Q150 4 159 32Z" fill="${LEAF}" stroke="${INK}" stroke-width="1.5"/>
${[70, 150, 230].map((y) => `<path d="M139 ${y} Q150 ${y + 5} 161 ${y}" fill="none" stroke="${INK}" stroke-width="2.5"/>`).join('')}
${leafShape(141, 70, -100, -34)}${leafShape(159, 150, 100, -34)}${leafShape(141, 230, -100, -34)}
<ellipse cx="167" cy="141" rx="5" ry="7" fill="${LEAF}" stroke="${INK}" stroke-width="1.2"/>
${label(152, 16, 250, 28, 'Bud')}
${label(160, 72, 250, 76, 'Node')}
${label(152, 110, 250, 112, 'Internode')}
${label(232, 128, 300, 180, 'Leaf')}
${label(171, 145, 250, 236, 'Bud in the|leaf angle')}
${arrow('M48 178 L48 104', INK, 3)}${text(14, 94, 'Grows up', { size: 17 })}`);

// 2. Taproot (mustard) and fibrous roots (grass), after NCERT Class 6 Fig. 2.5. Same soil line and scale.
const ground = `<rect x="0" y="120" width="400" height="180" fill="${SOIL}"/><line x1="0" y1="120" x2="400" y2="120" stroke="${ROOTLINE}" stroke-width="2"/>`;
save('taproot', `${ground}
<rect x="135" y="20" width="10" height="100" fill="${STEM}" stroke="${INK}" stroke-width="1.3"/>
${leafShape(135, 100, -60, -20)}${leafShape(145, 80, 60, -22)}${leafShape(135, 55, -50, -24)}
<path d="M137 148 Q112 160 90 190 M143 168 Q168 178 190 206 M138 200 Q118 212 104 236 M142 222 Q160 232 172 254 M136 128 Q118 134 100 150 M144 132 Q164 138 182 152" fill="none" stroke="${ROOTLINE}" stroke-width="2.2" stroke-linecap="round"/>
<path d="M133 120 C133 180 137 240 140 288 C143 240 147 180 147 120Z" fill="${ROOT}" stroke="${INK}" stroke-width="1.6"/>
${label(141, 260, 210, 270, 'Main root (taproot)')}
${label(186, 204, 230, 190, 'Side roots')}`);
const grassRoots = Array.from({ length: 13 }, (_, i) => { const a = -1.15 + i * 0.19; const ex = 140 + Math.sin(a) * 120, ey = 128 + Math.cos(a) * 140; return `<path d="M140 124 Q${140 + Math.sin(a) * 50} ${170 + Math.cos(a) * 20} ${ex.toFixed(0)} ${Math.min(290, ey).toFixed(0)}" fill="none" stroke="${ROOTLINE}" stroke-width="2" stroke-linecap="round"/>`; }).join('');
save('fibrous', `${ground}
${[-34, -20, -8, 4, 16, 30].map((d, i) => `<path d="M${136 + i * 2} 120 Q${140 + d * 0.6} 70 ${140 + d * 2} ${24 + (i % 3) * 14}" fill="none" stroke="${LEAF}" stroke-width="5" stroke-linecap="round"/>`).join('')}
${grassRoots}
${label(200, 250, 230, 270, 'Fibrous roots')}
${label(142, 124, 230, 150, 'All grow from|the stem base')}`);

// 3. Root pressure and transpiration pull: the same plant, water pushed from below or pulled from above.
const plant = `<rect x="0" y="220" width="400" height="80" fill="${SOIL}"/><line x1="0" y1="220" x2="400" y2="220" stroke="${ROOTLINE}" stroke-width="2"/>
<rect x="190" y="60" width="20" height="160" fill="${STEM}" stroke="${INK}" stroke-width="1.5"/><line x1="200" y1="62" x2="200" y2="270" stroke="${BLUE}" stroke-width="3"/>
${leafShape(190, 80, -70, -30)}${leafShape(210, 80, 70, -30)}${leafShape(190, 130, -70, -24)}${leafShape(210, 130, 70, -24)}
<path d="M200 220 Q180 250 150 280 M200 220 Q220 250 250 282 M200 230 L200 292" fill="none" stroke="${ROOTLINE}" stroke-width="3" stroke-linecap="round"/>`;
save('root-pressure', `${plant}
${[[140, 272], [160, 290], [262, 270], [236, 292], [120, 252]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#c58b2a"/>`).join('')}
${arrow('M222 282 L222 176', BLUE, 4)}${arrow('M178 282 L178 176', BLUE, 4)}
${label(120, 252, 100, 196, 'Ions|taken in', 'end')}
${label(222, 200, 260, 190, 'Water pushed|up from below')}
${label(200, 120, 280, 30, 'Xylem')}
${text(14, 40, 'Most at night', { size: 17, bold: true })}`);
const wave = (x, y, d) => `<path d="M${x} ${y} q${4 * d} -6 0 -12 q${-4 * d} -6 0 -12" fill="none" stroke="${BLUE}" stroke-width="2" marker-end="url(#ar)"/>`;
save('transpiration-pull', `${plant}
${wave(130, 60, 1)}${wave(150, 46, 1)}${wave(250, 46, -1)}${wave(270, 60, -1)}
${arrow('M222 200 L222 104', BLUE, 4)}${arrow('M178 200 L178 104', BLUE, 4)}
${label(276, 56, 290, 96, 'Water|vapour|lost')}
${label(222, 150, 262, 168, 'Water pulled|up from above')}
${text(14, 292, 'Most in the day', { size: 17, bold: true })}`);
console.log('drew root diagrams');
