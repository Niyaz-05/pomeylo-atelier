// Draws the Cell lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT Class 9 figures 2.7, 2.9, 2.10, 2.14 and 2.15
// (not copies of them). Run: node tools/diagrams/cell.mjs  → lessons/cell/public/img/diff/*.svg
import { INK, LEAF, LEAF_PALE, BLUE, saver, label, text, arrow } from './kit.mjs';

const save = saver('cell');
const WALL = '#cfe3b4', CYTO = '#fbf6e9', SAP = '#dcebf8', NUC = '#d9c6ea', NUC_DARK = '#7b5aa6', MITO = '#f2b48c', SALT = '#e08a2e';

// Small parts, drawn the same way in every picture.
const nucleus = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${NUC}" stroke="${INK}" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${r - 4}" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${x + 4}" cy="${y - 3}" r="${r / 3.4}" fill="${NUC_DARK}"/>`;
const mito = (x, y, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="17" ry="8" fill="${MITO}" stroke="${INK}" stroke-width="1.3"/><path d="M-11 0 l4 -5 l4 9 l4 -9 l4 9 l4 -9 l3 5" fill="none" stroke="${INK}" stroke-width="1"/></g>`;
const chloro = (x, y, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse rx="13" ry="6.5" fill="${LEAF}" stroke="${INK}" stroke-width="1.2"/><path d="M-7 -2 h4 M-2 2 h4 M4 -2 h4" stroke="#2f6b25" stroke-width="2"/></g>`;
const dots = (pts, r = 2, fill = INK) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');

// 1. Plant cell and animal cell (Fig. 2.10 b, c), drawn to one scale.
save('plant-cell', `
<rect x="24" y="40" width="220" height="220" rx="10" fill="${WALL}" stroke="${INK}" stroke-width="2"/>
<rect x="34" y="50" width="200" height="200" rx="6" fill="${CYTO}" stroke="${INK}" stroke-width="1.3"/>
<rect x="84" y="72" width="128" height="158" rx="36" fill="${SAP}" stroke="${INK}" stroke-width="1.3"/>
${nucleus(58, 150, 20)}
${chloro(96, 61)}${chloro(150, 61)}${chloro(150, 240)}${chloro(196, 240)}${chloro(223, 108, 90)}${chloro(223, 212, 90)}
${dots([[50, 80], [64, 210], [228, 160], [110, 240], [70, 62]], 1.6)}
${label(240, 62, 262, 46, 'Cell wall')}
${label(226, 112, 262, 100, 'Chloroplast')}
${label(234, 150, 262, 152, 'Cell membrane')}
${label(220, 172, 262, 204, 'Cytoplasm')}
${label(120, 200, 60, 280, 'Large vacuole')}
${label(52, 140, 40, 18, 'Nucleus')}`);

// The animal cell is used twice: for "plant or animal" and for "prokaryotic or eukaryotic".
const animal = (labels) => `
<path d="M40 140 C36 84 90 46 146 50 C204 54 240 96 236 150 C232 206 190 252 132 248 C76 244 44 200 40 140Z" fill="${CYTO}" stroke="${INK}" stroke-width="1.6"/>
<path d="M86 172 A46 46 0 0 1 96 108 M80 180 A54 54 0 0 1 90 100 M74 188 A62 62 0 0 1 84 92" fill="none" stroke="#a07cc4" stroke-width="1.6"/>
${nucleus(128, 148, 30)}
<path d="M186 136 q12 14 0 28 M193 132 q14 18 0 36 M200 128 q16 22 0 44" fill="none" stroke="#c46a8a" stroke-width="2.4" stroke-linecap="round"/>
${mito(80, 214, 30)}${mito(184, 212, -25)}${mito(150, 76, 10)}
<circle cx="190" cy="94" r="10" fill="${SAP}" stroke="${INK}" stroke-width="1.2"/><circle cx="118" cy="222" r="7" fill="${SAP}" stroke="${INK}" stroke-width="1.2"/>
${dots([[70, 130], [210, 120], [160, 196], [104, 196], [220, 180], [60, 160]], 1.6)}
${labels}`;
save('animal-cell', animal(`
${label(190, 94, 262, 50, 'Small vacuole')}
${label(235, 140, 262, 120, 'Cell membrane|(no cell wall)')}
${label(150, 156, 262, 180, 'Nucleus')}
${label(192, 214, 262, 232, 'Mitochondrion')}
${label(150, 232, 130, 280, 'Cytoplasm')}`));

// 2. Prokaryotic (a bacterium, Fig. 2.10 a) and eukaryotic (the animal cell). Not to the same scale:
// a real bacterium is about ten times smaller.
save('bacterium', `
<path d="M70 150 c-6 -14 -14 -14 -20 0 s-14 14 -20 0 s-14 -14 -20 0" fill="none" stroke="${INK}" stroke-width="2.2"/>
<rect x="70" y="105" width="200" height="90" rx="45" fill="${WALL}" stroke="${INK}" stroke-width="2"/>
<rect x="78" y="113" width="184" height="74" rx="37" fill="${CYTO}" stroke="${INK}" stroke-width="1.3"/>
<path d="M138 150 c4 -20 22 -22 30 -12 c8 10 20 -8 32 4 c12 12 -2 22 -12 18 c-10 -4 -14 14 -28 8 c-14 -6 -26 2 -22 -18z M150 146 c8 -8 18 4 28 -4 c6 6 -4 14 -14 10" fill="none" stroke="${NUC_DARK}" stroke-width="2.2"/>
${dots([[104, 132], [118, 168], [212, 128], [228, 168], [246, 146], [100, 152], [132, 124], [200, 174]], 2.6)}
${label(110, 116, 90, 64, 'Cell membrane')}
${label(252, 112, 280, 70, 'Cell wall')}
${label(246, 146, 290, 160, 'Ribosomes')}
${label(186, 160, 228, 240, 'Nucleoid|(no membrane)')}
${label(30, 150, 14, 240, 'Appendage for|locomotion')}`);
save('eukaryote', animal(`
${label(146, 136, 262, 52, 'Nucleus with|a membrane')}
${label(235, 140, 262, 118, 'Cell membrane')}
${label(200, 150, 262, 168, 'Golgi body')}
${label(192, 214, 262, 222, 'Mitochondrion')}
${label(80, 176, 36, 282, 'Endoplasmic reticulum')}`));

// 3. Diffusion (dye spreading in water) and osmosis (water crossing a selectively permeable membrane).
const beaker = (inside) => `
<path d="M50 70 L50 250 Q50 262 62 262 L238 262 Q250 262 250 250 L250 70" fill="none" stroke="${INK}" stroke-width="2.5"/>
<rect x="52" y="96" width="196" height="164" fill="#e8f3fc"/>
<line x1="52" y1="96" x2="248" y2="96" stroke="${BLUE}" stroke-width="1.5"/>
${inside}
<path d="M50 70 L50 250 Q50 262 62 262 L238 262 Q250 262 250 250 L250 70" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
// Dye: crowded in the middle, fewer and fewer further out (fixed points, so every run draws the same picture).
const dye = [];
for (let ring = 0; ring < 5; ring++) {
  const n = [10, 12, 10, 8, 6][ring], r = [6, 16, 32, 50, 72][ring];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ring; dye.push([150 + Math.cos(a) * r, 180 + Math.sin(a) * r * 0.85]); }
}
save('diffusion', beaker(`
${dots(dye, 3.2, '#8e3fb0')}
${arrow('M172 160 L204 136', INK, 2)}${arrow('M128 160 L96 136', INK, 2)}${arrow('M174 200 L206 226', INK, 2)}${arrow('M126 200 L94 226', INK, 2)}
`) + `
${label(244, 110, 262, 80, 'Water')}
${label(150, 180, 262, 150, 'Many dye|particles')}
${label(222, 190, 262, 220, 'Few dye|particles')}
${text(150, 40, 'No membrane needed', { anchor: 'middle' })}`);
const sugar = [[176, 120], [214, 132], [232, 176], [190, 166], [172, 214], [216, 222], [200, 248], [236, 110]];
save('osmosis', beaker(`
<line x1="150" y1="72" x2="150" y2="260" stroke="${INK}" stroke-width="3" stroke-dasharray="7 5"/>
${dots(sugar, 6, SALT)}
${arrow('M70 192 L208 192', BLUE, 4)}
${text(72, 182, 'Water', { color: BLUE, bold: true })}
`) + `
${text(100, 34, 'Dilute', { anchor: 'middle' })}${text(100, 56, 'solution', { anchor: 'middle' })}
${text(200, 34, 'Concentrated', { anchor: 'middle' })}${text(200, 56, 'solution', { anchor: 'middle' })}
${label(236, 110, 262, 120, 'Sugar|particles')}
${label(150, 240, 150, 284, 'Selectively permeable membrane', 'middle')}`);

// 4. Cell wall and cell membrane, seen close up at the edge of a cell (membrane after Fig. 2.7).
const wallBand = () => {
  let fibres = '';
  for (let y = 60; y < 300; y += 14) fibres += `<path d="M172 ${y} L228 ${y - 40} M172 ${y - 40} L228 ${y}" stroke="#7ea65a" stroke-width="1.4"/>`;
  return `<rect x="172" y="20" width="56" height="260" fill="${WALL}"/><g clip-path="url(#band)">${fibres}</g>
<defs><clipPath id="band"><rect x="172" y="20" width="56" height="260"/></clipPath></defs>
<rect x="172" y="20" width="56" height="260" fill="none" stroke="${INK}" stroke-width="2"/>`;
};
const saltDots = (x0, x1, y) => dots(Array.from({ length: Math.floor((x1 - x0) / 30) + 1 }, (_, i) => [x0 + i * 30, y]), 5, SALT);
save('wall', `
<rect x="228" y="20" width="172" height="260" fill="${CYTO}"/>
<line x1="238" y1="20" x2="238" y2="280" stroke="#999" stroke-width="2"/>
${wallBand()}
${arrow('M30 104 L300 104', BLUE, 4)}${text(30, 92, 'Water', { color: BLUE, bold: true })}
${saltDots(40, 300, 178)}${arrow('M30 196 L300 196', SALT, 3)}${text(30, 226, 'Salt', { color: '#a85a10', bold: true })}
${label(200, 40, 140, 30, 'Cell wall', 'end')}
${text(250, 138, 'Both pass', { size: 17 })}${text(250, 158, 'through', { size: 17 })}
${label(238, 250, 270, 262, 'Membrane', 'start')}`);
const lipid = (x, y, dir) => `<line x1="${x}" y1="${y}" x2="${x + dir * 14}" y2="${y - 2}" stroke="${INK}" stroke-width="1.2"/><line x1="${x}" y1="${y}" x2="${x + dir * 14}" y2="${y + 3}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="5" fill="#f2d66b" stroke="${INK}" stroke-width="1.2"/>`;
let bilayer = '';
for (let y = 24; y < 280; y += 11) if (y < 222 || y > 266) bilayer += lipid(180, y, 1) + lipid(220, y, -1);
save('membrane', `
<rect x="226" y="20" width="174" height="260" fill="${CYTO}"/>
${bilayer}
<path d="M186 220 C176 226 176 262 186 268 L214 268 C224 262 224 226 214 220Z" fill="#b9d3ef" stroke="${INK}" stroke-width="1.5"/>
${arrow('M30 104 L300 104', BLUE, 4)}${text(30, 92, 'Water', { color: BLUE, bold: true })}
${saltDots(40, 160, 178)}${arrow('M30 196 L162 196', SALT, 3)}${text(30, 226, 'Salt', { color: '#a85a10', bold: true })}
<path d="M240 168 l22 22 M262 168 l-22 22" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
${text(272, 186, 'Stopped', { size: 17 })}
${label(220, 40, 250, 40, 'Lipid bilayer')}
${label(214, 250, 262, 262, 'Protein')}`);

// 5. Mitochondrion (Fig. 2.14) and chloroplast (Fig. 2.15), drawn the same size.
const CX = 165, CY = 160;
const onEllipse = (rx, ry, a) => [CX + rx * Math.cos(a), CY + ry * Math.sin(a)];
/** The inner membrane of a mitochondrion: an ellipse with finger-like folds (cristae) pushed inwards. */
const cristae = (() => {
  const rx = 118, ry = 58, w = 6;
  // Folds hang down from the top at these x positions and stand up from the bottom at the others.
  const folds = [...[90, 130, 170, 210, 250].map((x) => -Math.acos((x - CX) / rx)), ...[110, 150, 190, 230].map((x) => Math.acos((x - CX) / rx))];
  const pts = [], done = new Set();
  for (let i = 0; i < 720; i++) {
    const a = -Math.PI + (i / 720) * Math.PI * 2;
    const f = folds.find((c) => Math.abs(CX + rx * Math.cos(a) - (CX + rx * Math.cos(c))) < w && Math.sign(a) === Math.sign(c));
    if (f === undefined) { pts.push(onEllipse(rx, ry, a)); continue; }
    if (done.has(f)) continue;
    done.add(f);
    // A finger: in from the wall towards the middle line, round tip, back out (in the order the outline runs).
    const [bx, by] = onEllipse(rx, ry, f), depth = ry * 0.7 - w;
    const uy = f < 0 ? 1 : -1, s = f < 0 ? 1 : -1;
    pts.push([bx - w * s, by], [bx - w * s, by + uy * depth]);
    for (let k = 1; k < 8; k++) { const t = Math.PI * (k / 8); pts.push([bx - w * s * Math.cos(t), by + uy * (depth + w * Math.sin(t))]); }
    pts.push([bx + w * s, by + uy * depth], [bx + w * s, by]);
  }
  return `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')}Z`;
})();
save('mitochondrion', `
<ellipse cx="${CX}" cy="${CY}" rx="135" ry="72" fill="${MITO}" stroke="${INK}" stroke-width="2"/>
<path d="${cristae}" fill="#fbe3d0" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
${label(...onEllipse(135, 72, -2.3), 40, 40, 'Outer membrane')}
${label(...onEllipse(118, 58, -0.62), 236, 40, 'Inner membrane')}
${label(190, 204, 160, 280, 'Cristae (folds)')}`);
const granum = (x, y) => Array.from({ length: 4 }, (_, i) => `<rect x="${x - 14}" y="${y - 14 + i * 7}" width="28" height="7" rx="3" fill="${LEAF}" stroke="#2f6b25" stroke-width="1"/>`).join('');
const stacks = [[82, 148], [128, 128], [128, 186], [178, 150], [222, 124], [222, 186], [262, 160]];
save('chloroplast', `
<ellipse cx="${CX}" cy="${CY}" rx="135" ry="72" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="2"/>
<ellipse cx="${CX}" cy="${CY}" rx="124" ry="62" fill="#eef7e4" stroke="${INK}" stroke-width="1.5"/>
<path d="M96 150 L114 132 M96 150 L114 186 M142 132 L164 150 M142 186 L164 150 M192 150 L208 128 M192 150 L208 186 M236 128 L248 158 M236 186 L248 162" stroke="#5f9a4a" stroke-width="1.5"/>
${stacks.map(([x, y]) => granum(x, y)).join('')}
${label(...onEllipse(135, 72, -2.3), 40, 40, 'Outer membrane')}
${label(...onEllipse(124, 62, -0.62), 236, 40, 'Inner membrane')}
${label(160, 196, 310, 250, 'Stroma')}
${label(128, 196, 60, 278, 'Discs with chlorophyll')}`);

console.log('drew the cell diagrams');
