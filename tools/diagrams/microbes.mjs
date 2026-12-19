// Draws the Microbes lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT Class 8 ch 2 pictures (Table 2.2 bacteria and
// bread mould, the virus in "Ever heard of", Fig. 2.9 and Fig. 2.12) and Class 9 Fig. 11.7 (budding); not copies.
// Run: node tools/diagrams/microbes.mjs  → lessons/microbes/public/img/diff/*.svg
import { INK, LEAF, saver, label, text } from './kit.mjs';

const save = saver('microbes');
const WALL = '#cfe3b4', CYTO = '#fbf6e9', NUC_DARK = '#7b5aa6', YEAST = '#f6ecd0', MOULD = '#6f7a73', SOIL = '#e9dcc6', ROOT = '#e2c79d';
const dots = (pts, r = 2, fill = INK) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');

// 1. A bacterium (one cell) and a virus (no cell). The virus is drawn far larger than it really is.
const hairs = (() => {
  // Short hair-like projections all round the rod-shaped cell (centre 190,150; straight sides 145..235; ends r 40).
  let s = '';
  const at = (x, y, nx, ny) => { s += `<line x1="${x}" y1="${y}" x2="${(x + nx * 8).toFixed(1)}" y2="${(y + ny * 8).toFixed(1)}" stroke="${INK}" stroke-width="1.2"/>`; };
  for (let x = 150; x <= 230; x += 16) { at(x, 110, 0, -1); at(x, 190, 0, 1); }
  for (const a of [-60, -30, 0, 30, 60]) { const r = (a * Math.PI) / 180; at(235 + 40 * Math.cos(r), 150 + 40 * Math.sin(r), Math.cos(r), Math.sin(r)); }
  for (const a of [-60, 60, -30, 30]) { const r = Math.PI - (a * Math.PI) / 180; at(145 + 40 * Math.cos(r), 150 + 40 * Math.sin(r), Math.cos(r), Math.sin(r)); }
  return s;
})();
save('bacterium', `
${hairs}
<path d="M105 150 c-8 -14 -16 -14 -22 0 s-14 14 -22 0 s-14 -14 -22 0 s-14 14 -20 2" fill="none" stroke="${INK}" stroke-width="2.2"/>
<rect x="105" y="110" width="170" height="80" rx="40" fill="${WALL}" stroke="${INK}" stroke-width="2"/>
<rect x="113" y="118" width="154" height="64" rx="32" fill="${CYTO}" stroke="${INK}" stroke-width="1.3"/>
<path d="M168 150 c4 -18 20 -20 28 -10 c8 10 18 -6 28 4 c10 10 -2 20 -12 16 c-10 -4 -12 12 -26 6 c-12 -6 -22 2 -18 -16z" fill="none" stroke="${NUC_DARK}" stroke-width="2.2"/>
${dots([[132, 140], [140, 166], [238, 138], [248, 164], [210, 172], [156, 130]], 2)}
${label(176, 106, 176, 40, 'Small hair-like projections', 'middle')}
${label(44, 150, 20, 84, 'Long hair-like|structure')}
${label(268, 132, 300, 104, 'Cell wall')}
${label(130, 178, 76, 252, 'Cell membrane')}
${label(196, 150, 222, 252, 'Nucleoid')}
${label(244, 158, 300, 206, 'Cytoplasm')}`);

const hexagon = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = (Math.PI / 3) * i - Math.PI / 2; return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`; }).join(' ');
save('virus', `
<polygon points="${hexagon(170, 92, 62)}" fill="#f3d9d3" stroke="${INK}" stroke-width="2.5"/>
<path d="M150 80 c10 -26 40 -10 26 6 c-14 16 -40 4 -24 -12 c14 -14 36 6 20 22 c-14 14 -36 4 -28 -10 c6 -12 26 -10 26 8 c0 16 -24 22 -30 6" fill="none" stroke="${NUC_DARK}" stroke-width="2.4"/>
<rect x="158" y="154" width="24" height="76" fill="#f3d9d3" stroke="${INK}" stroke-width="2"/>
${Array.from({ length: 7 }, (_, i) => `<line x1="158" y1="${164 + i * 10}" x2="182" y2="${164 + i * 10}" stroke="${INK}" stroke-width="1.2"/>`).join('')}
<rect x="140" y="230" width="60" height="9" fill="${INK}"/>
<path d="M144 239 L112 262 L120 290 M156 239 L140 270 L150 292 M184 239 L200 270 L190 292 M196 239 L228 262 L220 290" fill="none" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
${label(220, 56, 262, 40, 'Protein coat')}
${label(176, 98, 262, 112, 'Genetic|material')}
${label(182, 196, 262, 196, 'Tail')}
${text(262, 262, 'Not a cell:', { size: 17 })}${text(262, 282, 'no cytoplasm', { size: 17 })}`);

// 2. Useful (root nodules with Rhizobium, Fig. 2.12) and harmful (mould spoiling a fruit, Fig. 2.9).
const nodule = (x, y, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#f1cfae" stroke="${INK}" stroke-width="1.3"/>`;
save('useful', `
<rect x="0" y="54" width="400" height="246" fill="${SOIL}"/>
<line x1="0" y1="54" x2="400" y2="54" stroke="#8a6d45" stroke-width="2"/>
<path d="M146 54 L146 18 M146 30 q-24 -16 -38 -4 q18 10 38 4 M146 24 q22 -16 36 -6 q-16 12 -36 6" fill="${LEAF}" stroke="#2f6b25" stroke-width="2.5"/>
<path d="M140 54 C142 120 148 200 150 290 L154 290 C154 200 154 120 152 54Z" fill="${ROOT}" stroke="${INK}" stroke-width="1.5"/>
<path d="M146 90 C116 104 82 124 52 160 M148 120 C180 132 216 150 250 186 M148 160 C120 176 96 200 76 240 M150 200 C176 214 196 234 214 268 M146 70 C176 78 206 92 236 112" fill="none" stroke="${ROOT}" stroke-width="5" stroke-linecap="round"/>
<path d="M146 90 C116 104 82 124 52 160 M148 120 C180 132 216 150 250 186 M148 160 C120 176 96 200 76 240 M150 200 C176 214 196 234 214 268 M146 70 C176 78 206 92 236 112" fill="none" stroke="#a88a5c" stroke-width="1"/>
${nodule(116, 108)}${nodule(86, 126, 8)}${nodule(66, 146)}${nodule(184, 136, 8)}${nodule(220, 160)}${nodule(118, 188)}${nodule(96, 214, 8)}${nodule(176, 220)}${nodule(200, 246, 8)}${nodule(196, 88)}${nodule(158, 104, 6)}${nodule(140, 240, 6)}
${label(222, 160, 258, 140, 'Root nodules|(Rhizobium|bacteria inside)')}
${label(152, 270, 262, 250, 'Root of a|pea plant')}
${text(270, 40, 'Soil level', { size: 17 })}`);
const fuzz = [];
for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 8 + (i % 7) * 7; fuzz.push([214 + Math.cos(a) * r * 1.2, 112 + Math.sin(a) * r * 0.8]); }
save('harmful', `
<circle cx="160" cy="168" r="104" fill="#f2b33d" stroke="${INK}" stroke-width="2"/>
<path d="M96 120 q-4 30 4 64 M120 238 q30 10 64 0" fill="none" stroke="#d58f1c" stroke-width="2"/>
<path d="M160 64 q-4 -22 6 -40" fill="none" stroke="#5a7a3a" stroke-width="4" stroke-linecap="round"/>
${[[170, 112, 18], [196, 96, 20], [226, 92, 20], [254, 104, 18], [262, 128, 16], [236, 140, 20], [204, 140, 20], [178, 134, 16], [214, 116, 22], [190, 120, 18], [240, 118, 20], [222, 132, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e3e6e0" stroke="${MOULD}" stroke-width="1"/>`).join('')}
${[[170, 112, 18], [196, 96, 20], [226, 92, 20], [254, 104, 18], [262, 128, 16], [236, 140, 20], [204, 140, 20], [178, 134, 16], [214, 116, 22], [190, 120, 18], [240, 118, 20], [222, 132, 18]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 1.5}" fill="#e3e6e0"/>`).join('')}
${fuzz.map(([x, y]) => `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - 9).toFixed(1)}" stroke="${MOULD}" stroke-width="1"/><circle cx="${x.toFixed(1)}" cy="${(y - 10).toFixed(1)}" r="2.6" fill="${MOULD}"/>`).join('')}
<ellipse cx="96" cy="208" rx="22" ry="14" fill="#b07a2a" opacity="0.6"/>
${label(262, 92, 290, 44, 'Mould|(a fungus)')}
${label(100, 208, 30, 288, 'Soft, rotting patch')}
${label(250, 190, 290, 200, 'Fruit')}`);

// 3. Yeast (one cell; budding, Class 9 Fig. 11.7) and bread mould (many cells; Table 2.2), drawn to one scale.
const yeastCell = (x, y, rx, ry, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="${rx}" ry="${ry}" fill="${YEAST}" stroke="${INK}" stroke-width="2"/><circle cx="${-rx * 0.15}" cy="2" r="${Math.min(rx, ry) * 0.24}" fill="#b49ad0" stroke="${INK}" stroke-width="1"/></g>`;
save('yeast', `
${yeastCell(90, 92, 40, 31, -10)}${yeastCell(96, 210, 40, 31, 15)}${yeastCell(196, 250, 34, 27)}
${yeastCell(199, 114, 19, 16, -20)}
${yeastCell(180, 160, 48, 37, -20)}
${label(208, 104, 262, 70, 'Bud|(new cell)')}
${label(172, 162, 262, 150, 'Nucleus')}
${label(226, 178, 262, 216, 'Cell wall')}
${label(84, 68, 40, 24, 'One yeast cell')}`);
const head = (x, y) => `<circle cx="${x}" cy="${y}" r="17" fill="${MOULD}" stroke="${INK}" stroke-width="1.5"/>${dots([[x - 6, y - 5], [x + 5, y - 7], [x - 2, y + 4], [x + 7, y + 5], [x - 8, y + 6]], 1.6, '#cfd5cf')}`;
save('mould', `
<rect x="0" y="254" width="400" height="46" fill="#eccf96"/>
<line x1="0" y1="254" x2="400" y2="254" stroke="#a5824a" stroke-width="2"/>
<path d="M30 248 C90 242 150 252 210 244 C250 240 280 250 330 244 M120 249 C150 232 170 238 200 228" fill="none" stroke="${INK}" stroke-width="2"/>
<path d="M70 247 l-6 14 M70 247 l4 15 M160 250 l-5 14 M160 250 l5 13 M260 246 l-6 14 M260 246 l5 15" stroke="${INK}" stroke-width="1.5"/>
<path d="M70 247 C68 190 74 150 72 112 M160 250 C162 200 156 150 158 86 M200 228 C204 190 200 160 204 128 M260 246 C258 200 264 170 262 140" fill="none" stroke="${INK}" stroke-width="2"/>
${head(72, 96)}${head(158, 70)}${head(204, 112)}${head(262, 124)}
${label(276, 118, 300, 80, 'Sac-like|structure')}
${label(300, 246, 300, 206, 'Branched|threads')}
${text(20, 284, 'Bread', { size: 17 })}`);

console.log('drew the microbes diagrams');
