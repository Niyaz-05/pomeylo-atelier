// Draws the Stem lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 7 Fig. 10.8 transport,
// Class 10 Fig. 5.12 transpiration, Fig. 6.5 and 6.6 tropisms, Fig. 6.4 sensitive plant; Class 9 Fig. 3.9 phloem),
// not copies of them. Run from atelier/: node tools/diagrams/stem.mjs  → lessons/stem/public/img/diff/*.svg
import { saver, label, text, arrow, INK, LEAF, LEAF_PALE, BLUE } from './kit.mjs';

const save = saver('stem');
const SOIL = '#f3e6d3', ROOTLINE = '#8a6a44', STEM = '#cfe5bd', FOOD = '#e08a1e', VEIN = '#3d7a2a';
const leafShape = (x, y, dx, dy, w = 14) => {
  const len = Math.hypot(dx, dy), nx = -dy / len * w, ny = dx / len * w;
  return `<path d="M${x} ${y} Q${x + dx / 2 + nx} ${y + dy / 2 + ny} ${x + dx} ${y + dy} Q${x + dx / 2 - nx} ${y + dy / 2 - ny} ${x} ${y}Z" fill="${LEAF}" fill-opacity="0.6" stroke="${INK}" stroke-width="1.5"/><path d="M${x} ${y} L${x + dx * 0.9} ${y + dy * 0.9}" stroke="${VEIN}" stroke-width="1"/>`;
};

// 1. Transport in xylem and in phloem: the same plant, water path or food path.
const plant = (tube) => `<rect x="0" y="222" width="400" height="78" fill="${SOIL}"/><line x1="0" y1="222" x2="400" y2="222" stroke="${ROOTLINE}" stroke-width="2"/>
<path d="M190 222 L190 40 Q200 22 210 40 L210 222Z" fill="${STEM}" stroke="${INK}" stroke-width="1.5"/>
${leafShape(190, 80, -80, -30)}${leafShape(210, 110, 80, -30)}${leafShape(190, 150, -80, -24)}
<path d="M196 222 Q170 252 140 284 M204 222 Q230 252 262 286 M200 228 L200 294" fill="none" stroke="${ROOTLINE}" stroke-width="3" stroke-linecap="round"/>
<line x1="${tube === 'xylem' ? 196 : 205}" y1="40" x2="${tube === 'xylem' ? 196 : 205}" y2="222" stroke="${tube === 'xylem' ? BLUE : FOOD}" stroke-width="4"/>`;
save('xylem', `${plant('xylem')}
${arrow('M150 288 L176 260', BLUE, 3)}${arrow('M250 290 L224 262', BLUE, 3)}
${arrow('M178 210 L178 120', BLUE, 4)}${arrow('M180 84 L140 66', BLUE, 3)}${arrow('M220 112 L262 96', BLUE, 3)}
${label(196, 170, 260, 168, 'Xylem')}
${text(392, 30, 'Water and minerals', { size: 17, anchor: 'end' })}${text(392, 50, 'go UP only', { size: 17, anchor: 'end', bold: true })}
${text(14, 296, 'From the soil', { size: 17 })}`);
save('phloem', `${plant('phloem')}
${arrow('M150 72 L182 84', FOOD, 3)}${arrow('M252 98 L218 110', FOOD, 3)}
${arrow('M222 120 L222 200', FOOD, 4)}${arrow('M222 110 L222 48', FOOD, 4)}${arrow('M212 232 L240 270', FOOD, 3)}
${label(205, 170, 262, 172, 'Phloem')}
${text(14, 246, 'Food from leaves', { size: 17 })}${text(14, 268, 'UP and DOWN', { size: 17, bold: true })}
${text(392, 296, 'To roots for storage', { size: 17, anchor: 'end' })}
${label(222, 46, 262, 40, 'To buds')}`);

// 2. Transpiration (water vapour out of the stomata) and translocation (food in the sieve tubes).
const cells = Array.from({ length: 12 }, (_, i) => `<rect x="${20 + i * 30}" y="100" width="30" height="22" fill="#f7fbf2" stroke="${INK}" stroke-width="1.3"/>`).join('');
const inner = [[40, 150], [90, 140], [150, 154], [210, 142], [270, 150], [330, 144], [60, 186], [120, 182], [250, 186], [310, 184]]
  .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="14" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="1.1"/>`).join('');
const under = Array.from({ length: 12 }, (_, i) => (i === 6 ? '' : `<rect x="${20 + i * 30}" y="204" width="30" height="20" fill="#f7fbf2" stroke="${INK}" stroke-width="1.3"/>`)).join('');
const wave = (x, y) => `<path d="M${x} ${y} q6 8 0 16 q-6 8 0 16 q6 8 0 16" fill="none" stroke="${BLUE}" stroke-width="2.4" marker-end="url(#ar)"/>`;
save('transpiration', `<circle cx="40" cy="40" r="18" fill="#f6c945" stroke="#c99a12" stroke-width="1.5"/>
${cells}${inner}${under}
<ellipse cx="${20 + 6 * 30 + 9}" cy="214" rx="8" ry="11" fill="#cfe5bd" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${20 + 6 * 30 + 21}" cy="214" rx="8" ry="11" fill="#cfe5bd" stroke="${INK}" stroke-width="1.4"/>
${wave(215, 230)}${wave(194, 232)}
${arrow('M360 60 L300 140', BLUE, 3)}${text(392, 48, 'Water from xylem', { size: 17, anchor: 'end' })}
${label(222, 216, 280, 262, 'Stoma')}
${text(14, 262, 'Water vapour', { size: 17 })}${text(14, 282, 'leaves the plant', { size: 17 })}`);
const sieve = Array.from({ length: 4 }, (_, i) => `<rect x="150" y="${24 + i * 66}" width="56" height="66" fill="#fbe8cf" stroke="${INK}" stroke-width="1.8"/>`).join('');
const plates = [90, 156, 222].map((y) => `<line x1="150" y1="${y}" x2="206" y2="${y}" stroke="${INK}" stroke-width="3" stroke-dasharray="5 4"/>`).join('');
const companions = Array.from({ length: 6 }, (_, i) => `<rect x="208" y="${24 + i * 44}" width="20" height="44" rx="4" fill="#efe3f6" stroke="${INK}" stroke-width="1.3"/><circle cx="218" cy="${46 + i * 44}" r="4" fill="#7a5a9e"/>`).join('');
save('translocation', `${sieve}${plates}${companions}
${arrow('M168 200 L168 60', FOOD, 4)}${arrow('M188 80 L188 230', FOOD, 4)}
${label(160, 120, 120, 70, 'Sieve tube', 'end')}
${label(200, 156, 120, 170, 'Sieve plate|(pores)', 'end')}
${label(226, 112, 250, 80, 'Companion|cell')}
${text(250, 200, 'Food moves', { size: 17 })}${text(250, 220, 'up and down;', { size: 17 })}${text(250, 240, 'uses energy', { size: 17, bold: true })}`);

// 3. Phototropism (seedlings in a box, light from one side) and geotropism (pot on its side).
save('phototropism', `
<path d="M20 30 L300 30 L300 290 L20 290Z" fill="#f4f1ea" stroke="${INK}" stroke-width="2"/><line x1="300" y1="30" x2="300" y2="290" stroke="#fff" stroke-width="5"/>
${[70, 110, 150].map((y) => arrow(`M392 ${y} L330 ${y}`, '#e0a400', 3)).join('')}${text(392, 196, 'Light', { size: 19, anchor: 'end', bold: true })}
<path d="M120 286 L120 220 L106 196 L106 168 L174 168 L174 196 L160 220 L160 286Z" fill="#eaf3fb" stroke="${INK}" stroke-width="1.8"/>
<line x1="104" y1="168" x2="176" y2="168" stroke="${INK}" stroke-width="3"/>
<path d="M140 166 C140 120 160 90 230 76" fill="none" stroke="${LEAF}" stroke-width="5" stroke-linecap="round"/>${leafShape(230, 76, 30, -10, 9)}${leafShape(230, 76, 26, 12, 9)}
<path d="M140 170 C140 210 128 240 112 262" fill="none" stroke="${ROOTLINE}" stroke-width="3"/>
${label(180, 92, 196, 130, 'Shoot bends|towards light')}
${label(124, 252, 104, 270, 'Root bends|away', 'end')}`);
save('geotropism', `
<rect x="0" y="262" width="400" height="38" fill="${SOIL}"/>
<path d="M100 200 L210 160 L238 236 L132 266Z" fill="#d98c5f" stroke="${INK}" stroke-width="2"/>
<path d="M210 160 L238 236" stroke="${INK}" stroke-width="6"/>
<path d="M224 198 C270 190 300 150 300 70" fill="none" stroke="${LEAF}" stroke-width="5" stroke-linecap="round"/>${leafShape(300, 70, -32, -20, 9)}${leafShape(300, 70, 30, -22, 9)}${leafShape(296, 120, 36, -6, 9)}
<path d="M236 214 C280 220 290 240 296 288 M236 222 C262 236 262 260 258 290 M234 206 C300 210 330 240 340 290" fill="none" stroke="${ROOTLINE}" stroke-width="2.4"/>
${label(298, 96, 200, 50, 'Shoot grows|up', 'end')}
${label(262, 282, 180, 288, 'Roots grow down', 'end')}
${label(150, 230, 30, 150, 'Pot on|its side')}`);

// 4. Touch-me-not leaf folding (no growth) and a shoot bending to light (growth).
const leaflets = (open, x0, y0) => {
  const out = [`<path d="M${x0} ${y0} L${x0} ${y0 - 150}" stroke="${VEIN}" stroke-width="3"/>`];
  for (let i = 0; i < 6; i++) {
    const y = y0 - 40 - i * 20;
    if (open) out.push(leafShape(x0, y, -38, -6, 7), leafShape(x0, y, 38, -6, 7));
    else out.push(leafShape(x0, y, -10, -24, 5), leafShape(x0, y, 10, -24, 5));
  }
  return out.join('');
};
save('touch-me-not', `<rect x="0" y="262" width="400" height="38" fill="${SOIL}"/>
<path d="M100 262 L100 238 L140 238" fill="none" stroke="${VEIN}" stroke-width="4"/>${leaflets(true, 100, 238)}
<path d="M290 262 L290 236 Q300 226 300 210" fill="none" stroke="${VEIN}" stroke-width="4"/>
<g transform="rotate(22 300 210)">${leaflets(false, 300, 210)}</g>
${text(100, 288, 'Before touch', { size: 17, anchor: 'middle' })}${text(296, 288, 'Seconds after touch', { size: 17, anchor: 'middle' })}
${arrow('M168 150 L224 150', INK, 3)}
${text(196, 30, 'Leaflets fold, stalk droops', { size: 17, anchor: 'middle' })}`);
const bend = Array.from({ length: 6 }, (_, i) => { const y = 248 - i * 30; return `<rect x="140" y="${y - 30}" width="24" height="30" fill="#e3f1d6" stroke="${INK}" stroke-width="1.1"/><rect x="164" y="${y - 30}" width="24" height="30" fill="#e3f1d6" stroke="${INK}" stroke-width="1.1"/>`; }).join('');
save('shoot-light', `${[170, 210, 250].map((y) => arrow(`M392 ${y} L320 ${y}`, '#e0a400', 3)).join('')}${text(392, 290, 'Light', { size: 19, anchor: 'end', bold: true })}
<path d="M140 290 L140 120 C140 70 190 40 250 36 L254 60 C210 64 188 88 188 120 L188 290Z" fill="${STEM}" stroke="${INK}" stroke-width="2"/>
${[260, 230, 200, 170, 140].map((y) => `<line x1="140" y1="${y}" x2="188" y2="${y + 8}" stroke="${INK}" stroke-width="1"/><line x1="164" y1="${y + 4}" x2="164" y2="${y + 34}" stroke="${INK}" stroke-width="0.8"/>`).join('')}
${[250, 200, 150].map((y) => `<circle cx="152" cy="${y}" r="4" fill="${FOOD}"/>`).join('')}
${label(152, 200, 30, 170, 'Auxin|collects on|shaded side')}
${label(150, 128, 30, 70, 'Cells here|grow longer')}
${label(240, 48, 262, 110, 'Shoot bends|to light')}`);
console.log('drew stem diagrams');
