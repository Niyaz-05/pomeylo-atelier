// Draws the Animal tissues lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after NCERT Class 9 Fig. 3.12 and 3.13 and the lesson's slides
// (not copies of them). Run: node tools/diagrams/animal-tissues.mjs  → lessons/animal-tissues/public/img/diff/*.svg
import { INK, RED, MUSCLE, BONE, saver, label } from './kit.mjs';

const save = saver('animal-tissues');
const FIBRE = '#f1b9a6', BAND = '#c9705c', NUC = '#6b4e94', CART = '#dfeaf3', LIG = '#efe2b4', PLASMA = '#fbecc0';

// 1. Muscles (Fig. 3.13), all three drawn at one scale.
const stripes = (x0, x1, y0, y1, color, w = 3, gap = 9) => {
  let s = '';
  for (let x = x0 + 6; x < x1 - 4; x += gap) s += `<line x1="${x}" y1="${y0 + 3}" x2="${x}" y2="${y1 - 3}" stroke="${color}" stroke-width="${w}"/>`;
  return s;
};
const fibre = (y) => `<rect x="20" y="${y}" width="360" height="44" rx="10" fill="${FIBRE}" stroke="${INK}" stroke-width="2"/>
${stripes(20, 380, y, y + 44, BAND)}
${[50, 140, 230, 320].map((x, i) => `<ellipse cx="${x + (i % 2) * 20}" cy="${y + (i % 2 ? 37 : 7)}" rx="11" ry="4.5" fill="${NUC}"/>`).join('')}`;
save('skeletal', `
${fibre(70)}${fibre(122)}${fibre(174)}
${label(70, 77, 50, 30, 'Many nuclei in each fibre')}
${label(294, 196, 300, 262, 'Striations', 'start')}
${label(120, 218, 60, 262, 'Long, unbranched fibre')}`);
const spindle = (x, y, len, h) => `<path d="M${x} ${y} Q${x + len / 2} ${y - h} ${x + len} ${y} Q${x + len / 2} ${y + h} ${x} ${y}Z" fill="${FIBRE}" stroke="${INK}" stroke-width="1.6"/><ellipse cx="${x + len / 2}" cy="${y}" rx="12" ry="4" fill="${NUC}"/>`;
const smoothRows = [];
for (let r = 0; r < 6; r++) for (let c = -1; c < 3; c++) smoothRows.push([20 + c * 150 + (r % 2) * 75, 70 + r * 28]);
save('smooth', `
<clipPath id="box"><rect x="20" y="52" width="360" height="172"/></clipPath>
<g clip-path="url(#box)">${smoothRows.map(([x, y]) => spindle(x, y, 150, 30)).join('')}</g>
<rect x="20" y="52" width="360" height="172" fill="none" stroke="${INK}" stroke-width="1" stroke-dasharray="4 4"/>
${label(171, 98, 140, 24, 'Spindle-shaped cell')}
${label(170, 154, 230, 262, 'Single nucleus', 'start')}
${label(70, 182, 30, 262, 'No striations')}`);
// Cardiac: branched fibres. Drawn twice: thick outline first, then fill on top, so joined branches show one outline.
const pieces = [
  'M20 70 H380 V112 H20Z', 'M20 176 H380 V218 H20Z',
  'M120 100 L170 100 L240 188 L190 188Z', 'M300 100 L346 100 L300 188 L254 188Z',
];
save('cardiac', `
${pieces.map((d) => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`).join('')}
${pieces.map((d) => `<path d="${d}" fill="${FIBRE}"/>`).join('')}
${stripes(20, 380, 70, 112, '#dc9a88', 2, 11)}${stripes(20, 380, 176, 218, '#dc9a88', 2, 11)}
${[[70, 91], [262, 91], [80, 197], [340, 197], [205, 150]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="5" fill="${NUC}"/>`).join('')}
${label(222, 160, 300, 262, 'Branches', 'start')}
${label(80, 197, 30, 262, 'One nucleus|per cell')}
${label(150, 80, 120, 30, 'Faint striations')}`);

// 2. A knee joint (Fig. 3.12 c), the same drawing twice: the tendon picked out, then the ligaments.
const joint = (pick) => {
  const dim = (part) => (part === pick ? 1 : 0.35);
  return `
<path d="M166 0 L214 0 L216 108 C232 112 246 126 240 146 L140 146 C134 126 148 112 164 108Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M140 168 L240 168 C244 188 228 196 218 200 L214 300 L168 300 L164 200 C152 196 136 188 140 168Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<g opacity="${pick === 'ligament' ? 1 : 0.6}"><rect x="140" y="146" width="100" height="7" rx="3" fill="${CART}" stroke="${INK}" stroke-width="1"/><rect x="140" y="161" width="100" height="7" rx="3" fill="${CART}" stroke="${INK}" stroke-width="1"/></g>
<g opacity="${dim('ligament')}">
<path d="M136 120 L148 120 L150 196 L138 196Z" fill="${LIG}" stroke="${INK}" stroke-width="1.5"/>
<path d="M232 120 L244 120 L242 196 L230 196Z" fill="${LIG}" stroke="${INK}" stroke-width="1.5"/>
</g>
<g opacity="${dim('tendon')}">
<path d="M222 6 C262 10 286 40 280 80 C276 104 262 112 254 116 L240 116 C236 90 228 40 222 6Z" fill="${MUSCLE}" stroke="${INK}" stroke-width="2"/>
<path d="M232 20 C244 50 248 80 248 110 M244 16 C258 46 262 80 254 112 M256 24 C268 50 272 80 262 108" fill="none" stroke="#d99a7a" stroke-width="1.2"/>
<path d="M240 116 L254 116 C262 150 258 196 222 236 L214 226 C244 190 246 150 240 116Z" fill="#f7f1e6" stroke="${INK}" stroke-width="1.8"/>
</g>`;
};
save('tendon', `${joint('tendon')}
${label(268, 60, 300, 40, 'Muscle')}
${label(252, 170, 284, 170, 'Tendon:|joins muscle|to bone')}
${label(190, 260, 290, 262, 'Bone')}
${label(180, 40, 110, 30, 'Bone', 'end')}`);
save('ligament', `${joint('ligament')}
${label(142, 158, 110, 100, 'Ligament:|joins bone|to bone', 'end')}
${label(236, 186, 290, 228, 'Ligament')}
${label(190, 150, 290, 130, 'Cartilage')}
${label(190, 260, 110, 262, 'Bone', 'end')}
${label(180, 40, 110, 30, 'Bone', 'end')}`);

// 3. Bone and cartilage, seen under a microscope; and blood (Fig. 3.12 a). One scale for bone and cartilage.
const boneCell = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="5" ry="2.6" fill="${INK}"/><path d="M-5 0 l-5 -3 M-5 0 l-5 3 M5 0 l5 -3 M5 0 l5 3 M0 -2 l0 -5 M0 2 l0 5" stroke="${INK}" stroke-width="0.9"/></g>`;
const osteon = (cx, cy) => {
  let s = '';
  for (const r of [56, 42, 28]) s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#b9a37a" stroke-width="1.4"/>`;
  for (const [r, n] of [[49, 10], [35, 7]]) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + r; s += boneCell(cx + r * Math.cos(a), cy + r * Math.sin(a), (a * 180) / Math.PI + 90); }
  return s + `<circle cx="${cx}" cy="${cy}" r="11" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
};
save('bone', `
<rect x="20" y="40" width="360" height="190" rx="14" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<clipPath id="bn"><rect x="20" y="40" width="360" height="190" rx="14"/></clipPath>
<g clip-path="url(#bn)">${osteon(110, 134)}${osteon(250, 120)}${osteon(350, 210)}</g>
${label(61, 134, 40, 266, 'Bone cells')}
${label(300, 60, 290, 22, 'Hard, rigid matrix', 'end')}
${label(250, 156, 220, 266, 'Cells in rings')}`);
const group = (x, y, n) => {
  const off = [[0, 0], [14, 2], [6, 13], [-8, 10]].slice(0, n);
  return `<ellipse cx="${x + 4}" cy="${y + 6}" rx="${n > 2 ? 20 : 16}" ry="${n > 2 ? 17 : 12}" fill="#fff" stroke="#7d97ad" stroke-width="1.2"/>` +
    off.map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="5" fill="#8fa9c4" stroke="${INK}" stroke-width="0.8"/>`).join('');
};
save('cartilage', `
<rect x="20" y="40" width="360" height="190" rx="14" fill="${CART}" stroke="${INK}" stroke-width="2"/>
${[[70, 80, 2], [150, 70, 3], [250, 84, 2], [330, 72, 2], [96, 150, 3], [196, 140, 2], [290, 150, 3], [60, 200, 2], [160, 200, 2], [250, 202, 2], [340, 190, 2]].map(([x, y, n]) => group(x, y, n)).join('')}
${label(96, 150, 40, 266, 'Cartilage cells')}
${label(300, 120, 290, 22, 'Soft, jelly-like matrix', 'end')}
${label(290, 158, 220, 266, 'Cells in groups')}`);
const rbc = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="${RED}" stroke="#8f231c" stroke-width="1.2"/><ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#b8322a"/>`;
save('blood', `
<rect x="20" y="40" width="360" height="190" rx="14" fill="${PLASMA}" stroke="${INK}" stroke-width="2"/>
${[[60, 80], [130, 70], [210, 92], [300, 76], [350, 120], [80, 150], [170, 160], [250, 190], [330, 196], [60, 205], [140, 210]].map(([x, y]) => rbc(x, y)).join('')}
<circle cx="250" cy="134" r="19" fill="#e6ddf0" stroke="#6b4e94" stroke-width="1.5"/><path d="M240 130 q6 -10 13 -1 q7 9 -2 14" fill="none" stroke="#6b4e94" stroke-width="3.5"/>
${[[110, 115], [190, 128], [300, 150], [215, 215]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#8a5a9e"/>`).join('')}
${label(130, 70, 110, 22, 'Red blood cells (RBCs)')}
${label(262, 120, 300, 266, 'WBC', 'start')}
${label(190, 128, 150, 266, 'Platelets')}
${label(30, 120, 26, 266, 'Plasma')}`);

console.log('drew the animal-tissues diagrams');
