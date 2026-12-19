// Draws the Reproductive lesson's "differentiate" diagrams: simple labelled line drawings, the way a student draws
// them in an exam. Our own drawings, made after NCERT Class 10 Ch. 7 (Figs. 7.1, 7.2, 7.7, 7.8) and Class 9 Ch. 11
// (Fig. 11.13), not copies of them. Child-safe: single cells, single-celled organisms and flowers only.
// Run: node tools/diagrams/reproductive.mjs  → lessons/reproductive/public/img/diff/*.svg
import { saver, label, text, arrow, INK, LEAF, LEAF_PALE } from './kit.mjs';

const save = saver('reproductive');
const CELL = '#f6e7b8', NUC = '#9b6a4a', PETAL = '#f4b8c8', POLLEN = '#e9b400', EGG = '#fbe3cf';

/** An Amoeba-like blob centred at (x,y), size s. */
const amoeba = (x, y, s, nuclei = [[0, 0]]) => {
  const pts = [[1, 0], [0.7, 0.55], [0.15, 0.8], [-0.5, 0.75], [-0.95, 0.2], [-0.8, -0.45], [-0.25, -0.85], [0.45, -0.75]];
  const p = pts.map(([a, b]) => [x + a * s, y + b * s * 0.8]);
  const d = `M${p[0][0]} ${p[0][1]} ` + p.map((q, i) => { const n = p[(i + 1) % p.length]; return `Q${q[0] + (n[0] - x) * 0.25} ${q[1] + (n[1] - y) * 0.25} ${(q[0] + n[0]) / 2} ${(q[1] + n[1]) / 2}`; }).join(' ') + 'Z';
  return `<path d="${d}" fill="${CELL}" stroke="${INK}" stroke-width="1.8"/>` + nuclei.map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${Math.max(4, s * 0.16)}" fill="${NUC}"/>`).join('');
};

// 1. Asexual and sexual reproduction.
save('asexual', `${amoeba(70, 130, 46)}
${arrow('M128 130 L186 90', INK, 2.5)}${arrow('M128 130 L186 176', INK, 2.5)}
${amoeba(260, 76, 40)}${amoeba(260, 190, 40)}
${label(70, 130, 40, 216, 'One parent')}
${label(296, 70, 390, 24, 'Two offspring', 'end')}
${text(176, 270, 'Offspring are copies of the parent', { anchor: 'middle', size: 17 })}
${text(176, 292, 'No gametes', { anchor: 'middle', size: 17, bold: true })}`);
save('sexual', `<circle cx="80" cy="96" r="44" fill="${EGG}" stroke="${INK}" stroke-width="1.8"/><circle cx="80" cy="96" r="12" fill="${NUC}"/>
<ellipse cx="68" cy="214" rx="12" ry="8" fill="#dfe8f6" stroke="${INK}" stroke-width="1.5"/><circle cx="66" cy="214" r="4" fill="${NUC}"/><path d="M56 214 C40 206 30 224 14 214" fill="none" stroke="${INK}" stroke-width="1.8"/>
${arrow('M132 104 L210 136', INK, 2.5)}${arrow('M88 210 L210 162', INK, 2.5)}
<circle cx="268" cy="150" r="46" fill="${EGG}" stroke="${INK}" stroke-width="1.8"/><circle cx="268" cy="150" r="13" fill="${NUC}"/>
${label(110, 70, 140, 30, 'Female gamete')}
${label(80, 214, 110, 262, 'Male gamete')}
${label(300, 120, 328, 74, 'Zygote', 'start')}
${text(296, 230, 'Two parents', { anchor: 'middle', size: 17, bold: true })}
${text(296, 252, 'Gametes fuse:', { anchor: 'middle', size: 17 })}${text(296, 272, 'variation', { anchor: 'middle', size: 17 })}`);

// 2. Binary fission (Amoeba) and multiple fission (Plasmodium).
const step = (x, y, kind) => {
  if (kind === 1) return amoeba(x, y, 30);
  if (kind === 2) return amoeba(x, y, 32, [[-0.3, 0], [0.3, 0]]);
  return `<path d="M${x - 34} ${y} C${x - 34} ${y - 26} ${x - 6} ${y - 30} ${x} ${y - 10} C${x + 6} ${y - 30} ${x + 34} ${y - 26} ${x + 34} ${y} C${x + 34} ${y + 26} ${x + 6} ${y + 30} ${x} ${y + 10} C${x - 6} ${y + 30} ${x - 34} ${y + 26} ${x - 34} ${y}Z" fill="${CELL}" stroke="${INK}" stroke-width="1.8"/><circle cx="${x - 16}" cy="${y}" r="5" fill="${NUC}"/><circle cx="${x + 16}" cy="${y}" r="5" fill="${NUC}"/>`;
};
save('binary', `${step(46, 100, 1)}${arrow('M82 100 L104 100', INK, 2)}${step(146, 100, 2)}${arrow('M184 100 L206 100', INK, 2)}${step(250, 100, 3)}
${arrow('M288 100 L308 80', INK, 2)}${arrow('M288 100 L308 122', INK, 2)}${amoeba(350, 60, 24)}${amoeba(350, 144, 24)}
${label(46, 100, 30, 190, 'Parent cell')}
${label(158, 100, 120, 236, 'Nucleus divides|into two')}
${label(374, 150, 392, 196, 'Two daughter|cells', 'end')}
${text(16, 288, 'Example: Amoeba', { size: 18, bold: true })}`);
const plasm = () => {
  const out = [];
  for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2, r = i % 2 ? 26 : 46; out.push([96 + Math.cos(a) * r, 130 + Math.sin(a) * r * 0.9]); }
  return out;
};
save('multiple', `<circle cx="96" cy="130" r="72" fill="#fdf3dc" stroke="${INK}" stroke-width="2.5"/><circle cx="96" cy="130" r="64" fill="${CELL}" stroke="${INK}" stroke-width="1"/>
${plasm().map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${NUC}"/>`).join('')}
${arrow('M178 130 L224 130', INK, 3)}
${[[262, 76], [306, 70], [350, 84], [252, 124], [296, 118], [340, 132], [372, 172], [262, 172], [306, 166], [330, 210], [282, 214]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="11" fill="${CELL}" stroke="${INK}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="4" fill="${NUC}"/>`).join('')}
${label(150, 74, 170, 30, 'Covering (cyst)')}
${label(96, 130, 40, 236, 'Many nuclei at once')}
${label(330, 210, 392, 262, 'Many daughter cells', 'end')}
${text(16, 292, 'Example: Plasmodium', { size: 18, bold: true })}`);

// 3. Self- and cross-pollination: flowers with stamens and pistil.
const flower = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
<path d="M0 120 L0 40" stroke="#4d7a3a" stroke-width="5"/><path d="M0 100 C-24 88 -40 96 -46 108 C-24 112 -10 108 0 100Z" fill="${LEAF}" stroke="#4d7a3a" stroke-width="1.2"/>
<path d="M0 40 C-50 30 -64 -10 -50 -40 C-30 -16 -16 0 0 20 C16 0 30 -16 50 -40 C64 -10 50 30 0 40Z" fill="${PETAL}" stroke="${INK}" stroke-width="1.6"/>
<path d="M-6 36 L-6 -16 C-6 -24 6 -24 6 -16 L6 36Z" fill="#a9d18e" stroke="${INK}" stroke-width="1.4"/><ellipse cx="0" cy="-20" rx="10" ry="5" fill="#7bb661" stroke="${INK}" stroke-width="1.2"/>
<path d="M-16 34 L-26 -8 M16 34 L26 -8" stroke="${INK}" stroke-width="1.6"/>
<ellipse cx="-26" cy="-12" rx="6" ry="10" fill="${POLLEN}" stroke="${INK}" stroke-width="1.2"/><ellipse cx="26" cy="-12" rx="6" ry="10" fill="${POLLEN}" stroke="${INK}" stroke-width="1.2"/></g>`;
save('self', `${flower(170, 130, 1.5)}
${arrow('M128 108 C110 60 146 70 162 96', POLLEN, 3)}
${label(131, 112, 60, 250, 'Anther', 'end')}
${label(170, 100, 250, 40, 'Stigma of the|same flower')}
${text(16, 30, 'Pollen goes to', { size: 18 })}${text(16, 52, 'its own stigma', { size: 18 })}
${text(250, 270, 'One plant', { size: 18, bold: true })}`);
save('cross', `${flower(90, 130)}${flower(300, 130)}
<rect x="0" y="252" width="400" height="48" fill="${LEAF_PALE}"/>

${arrow('M116 116 C170 40 250 40 296 106', POLLEN, 3)}
${text(195, 34, 'By wind, water or animals', { anchor: 'middle', size: 17 })}
${label(116, 118, 160, 196, 'Anther')}
${label(300, 110, 240, 150, 'Stigma', 'end')}
${text(90, 280, 'Plant 1', { anchor: 'middle', size: 18, bold: true })}${text(300, 280, 'Plant 2', { anchor: 'middle', size: 18, bold: true })}`);

// 4. Pollination and fertilisation.
save('pollination', `${flower(200, 130, 1.5)}
${arrow('M158 108 C140 60 176 70 192 96', POLLEN, 3)}
${label(161, 112, 90, 224, 'Anther', 'end')}
${label(200, 100, 280, 40, 'Stigma')}
${text(16, 30, 'Pollen moves from', { size: 18 })}${text(16, 52, 'anther to stigma', { size: 18 })}
${text(250, 274, 'Comes first,', { size: 18 })}${text(250, 296, 'then fertilisation', { size: 18 })}`);
save('fertilisation', `<path d="M180 30 C176 24 224 24 220 30 L212 46 L208 150 C250 160 270 200 266 236 C262 276 230 292 200 292 C170 292 138 276 134 236 C130 200 150 160 192 150 L188 46Z" fill="#cfe5b8" stroke="${INK}" stroke-width="2"/>
<circle cx="200" cy="22" r="8" fill="${POLLEN}" stroke="${INK}" stroke-width="1.3"/>
<path d="M200 28 C202 80 196 130 202 170 C206 196 204 214 200 228" fill="none" stroke="#c98a10" stroke-width="3"/>
<ellipse cx="200" cy="240" rx="40" ry="30" fill="#f6efd9" stroke="${INK}" stroke-width="1.6"/>
<circle cx="200" cy="248" r="11" fill="${EGG}" stroke="${INK}" stroke-width="1.6"/><circle cx="200" cy="248" r="4" fill="${NUC}"/>
<circle cx="200" cy="230" r="4" fill="#3f73c8"/>
${label(206, 22, 260, 22, 'Pollen grain')}
${label(202, 110, 260, 90, 'Pollen tube')}
${label(198, 230, 150, 120, 'Male germ|cell', 'end')}
${label(209, 252, 290, 262, 'Egg cell', 'start')}
${label(162, 240, 110, 190, 'Ovule', 'end')}
${text(10, 270, 'Inside the', { size: 18 })}${text(10, 292, 'ovary', { size: 18 })}`);

// 5. Male gamete (sperm) and female gamete (egg): cells only.
save('egg', `<circle cx="170" cy="150" r="104" fill="#f8f1e4" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>
<circle cx="170" cy="150" r="92" fill="${EGG}" stroke="${INK}" stroke-width="2"/>
${Array.from({ length: 40 }, (_, i) => { const a = i * 2.4, r = 30 + (i * 13) % 55; return `<circle cx="${(170 + Math.cos(a) * r).toFixed(1)}" cy="${(150 + Math.sin(a) * r).toFixed(1)}" r="2.6" fill="#e3b77e"/>`; }).join('')}
<circle cx="170" cy="150" r="20" fill="${NUC}" stroke="${INK}" stroke-width="1.5"/>
${label(170, 150, 286, 40, 'Nucleus')}
${label(222, 120, 286, 90, 'Food store')}
${label(262, 190, 300, 230, 'Jelly coat')}
<g transform="translate(330 268)"><ellipse cx="0" cy="0" rx="3" ry="2" fill="#3f73c8"/><path d="M-3 0 C-14 -4 -22 4 -40 0" fill="none" stroke="${INK}" stroke-width="1.2"/></g>
${text(386, 292, 'a sperm, same scale', { anchor: 'end', size: 16 })}
${text(10, 290, 'Large; cannot move', { size: 18, bold: true })}`);
save('sperm', `<ellipse cx="300" cy="140" rx="40" ry="26" fill="#dfe8f6" stroke="${INK}" stroke-width="2"/><ellipse cx="306" cy="140" rx="24" ry="16" fill="${NUC}"/>
<path d="M260 132 L214 136 L214 144 L260 148Z" fill="#c9d8ee" stroke="${INK}" stroke-width="1.6"/>
<path d="M214 140 C190 120 170 160 146 140 C122 120 102 160 78 140 C54 120 34 152 12 140" fill="none" stroke="${INK}" stroke-width="2.5"/>
${label(300, 120, 290, 64, 'Head with|nucleus', 'end')}
${label(236, 140, 250, 210, 'Middle piece')}
${label(110, 146, 90, 210, 'Tail', 'end')}
${text(10, 246, 'Drawn far larger: a sperm', { size: 17 })}${text(10, 266, 'is much smaller than the egg', { size: 17 })}
${text(10, 290, 'Small; swims (motile)', { size: 18, bold: true })}`);
console.log('drew reproductive diagrams');
