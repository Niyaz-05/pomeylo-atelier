// Draws the Plant Tissues lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT Class 9 figures (Fig. 3.3 apical meristem,
// Fig. 3.4 annual rings, Fig. 3.8 simple permanent tissues, Fig. 3.9 xylem and phloem), not copies of them.
// Run from atelier/: node tools/diagrams/plant-tissues.mjs  → lessons/plant-tissues/public/img/diff/*.svg
import { saver, label, text, arrow, INK, LEAF, LEAF_PALE } from './kit.mjs';

const save = saver('plant-tissues');
const WOOD = '#b07a4a', PECTIN = '#e7a9c4', CYTO = '#e9dcf2', ROOTC = '#8a6a44';
const box = (body) => `<clipPath id="area"><rect x="16" y="16" width="250" height="268" rx="8"/></clipPath>
<g clip-path="url(#area)">${body}</g><rect x="16" y="16" width="250" height="268" rx="8" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
const centres = (dx, dy) => { const out = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) out.push([20 + c * dx + (r % 2) * dx / 2, 20 + r * dy]); return out; };
const hex = (x, y, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + (i * Math.PI) / 3; return `${(x + Math.cos(a) * r).toFixed(1)},${(y + Math.sin(a) * r).toFixed(1)}`; }).join(' ');

// Simple permanent tissues, cut across (Fig. 3.8).
const parenchyma = box(`<rect x="16" y="16" width="250" height="268" fill="#f4f8ee"/>${centres(48, 42).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="23" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="1.3"/><circle cx="${x + 11}" cy="${y - 8}" r="4.5" fill="#9b7bb8"/>`).join('')}`);
const collenchyma = box(`${centres(46, 40).map(([x, y]) => `<polygon points="${hex(x, y, 26)}" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="1.3"/>`).join('')}
${centres(46, 40).flatMap(([x, y]) => [0, 1, 2, 3, 4, 5].map((i) => { const a = Math.PI / 6 + (i * Math.PI) / 3; return `<circle cx="${(x + Math.cos(a) * 26).toFixed(1)}" cy="${(y + Math.sin(a) * 26).toFixed(1)}" r="6.5" fill="${PECTIN}"/>`; })).join('')}
${centres(46, 40).map(([x, y]) => `<circle cx="${x + 8}" cy="${y - 6}" r="4" fill="#9b7bb8"/>`).join('')}`);
const sclerenchyma = box(`<rect x="16" y="16" width="250" height="268" fill="${WOOD}"/>${centres(40, 35).map(([x, y]) => `<polygon points="${hex(x, y, 21)}" fill="#d9b48c" stroke="${INK}" stroke-width="1"/><circle cx="${x}" cy="${y}" r="6" fill="#fff" stroke="${INK}" stroke-width="1"/>`).join('')}`);
save('parenchyma', `${parenchyma}
${label(116, 125, 272, 60, 'Thin wall')}
${label(141, 104, 272, 124, 'Space|between|cells')}
${label(150, 138, 272, 200, 'Living cell|with nucleus')}`);
save('collenchyma', `${collenchyma}
${label(146, 133, 272, 60, 'Walls thick at|the corners|(pectin)')}
${label(168, 174, 272, 170, 'Living cell')}
${label(110, 220, 272, 240, 'Little space|between cells')}`);
save('sclerenchyma', `${sclerenchyma}
${label(118, 128, 272, 60, 'Thick wall|(lignin)')}
${label(160, 125, 272, 160, 'Cell is dead:|empty space')}
${text(272, 252, 'Hard, woody,', { size: 17 })}${text(272, 272, 'no spaces', { size: 17 })}`);

// Meristematic (small, dividing) and permanent tissue (parenchyma as the example).
const meristem = [];
for (let r = 0; r < 10; r++) for (let c = 0; c < 9; c++) {
  const x = 16 + c * 28, y = 16 + r * 27;
  meristem.push(`<rect x="${x}" y="${y}" width="28" height="27" fill="${CYTO}" stroke="${INK}" stroke-width="1"/>` +
    ((r === 3 && c === 4) || (r === 6 && c === 2) ? `<circle cx="${x + 9}" cy="${y + 13}" r="5" fill="#5b3d7a"/><circle cx="${x + 19}" cy="${y + 13}" r="5" fill="#5b3d7a"/><line x1="${x + 14}" y1="${y + 2}" x2="${x + 14}" y2="${y + 25}" stroke="${INK}" stroke-dasharray="3 2"/>` : `<circle cx="${x + 14}" cy="${y + 13.5}" r="8" fill="#5b3d7a"/>`));
}
save('meristematic', `${box(meristem.join(''))}
${label(128, 97, 272, 50, 'Small cells,|thin walls')}
${label(198, 125, 272, 130, 'Large|nucleus;|dense|cytoplasm')}
${label(144, 205, 272, 200, 'Cell dividing')}
${text(272, 262, 'No spaces,', { size: 17 })}${text(272, 282, 'no vacuole', { size: 17 })}`);
const perm = box(`<rect x="16" y="16" width="250" height="268" fill="#f4f8ee"/>${centres(64, 56).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="31" fill="#fff" stroke="${INK}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="22" fill="#eaf4fb" stroke="#6aa6d8" stroke-width="1"/><circle cx="${x + 20}" cy="${y - 16}" r="4.5" fill="#9b7bb8"/>`).join('')}`);
save('permanent', `${perm}
${label(148, 132, 272, 50, 'Large cells')}
${label(128, 136, 272, 110, 'Large vacuole')}
${label(116, 104, 272, 170, 'Spaces|between cells')}
${text(272, 252, 'No longer', { size: 17 })}${text(272, 272, 'divides', { size: 17 })}`);

// Xylem and phloem, drawn lengthwise (after Fig. 3.9). Same scale, same layout.
const rings = Array.from({ length: 16 }, (_, i) => `<line x1="65" y1="${58 + i * 13}" x2="115" y2="${58 + i * 13}" stroke="${WOOD}" stroke-width="3"/>`).join('');
const spindle = (x, w, y1, y2, fill, wall) => `<path d="M${x} ${y1} L${x + w / 2} ${y1 + 22} L${x + w / 2} ${y2 - 22} L${x} ${y2} L${x - w / 2} ${y2 - 22} L${x - w / 2} ${y1 + 22}Z" fill="${fill}" stroke="${INK}" stroke-width="${wall}"/>`;
const parenStack = (x, w) => Array.from({ length: 5 }, (_, i) => `<rect x="${x}" y="${50 + i * 40}" width="${w}" height="40" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="1.4"/><circle cx="${x + w / 2}" cy="${70 + i * 40}" r="5" fill="#9b7bb8"/>`).join('');
save('xylem', `
<rect x="65" y="50" width="50" height="200" fill="#fff" stroke="${INK}" stroke-width="3"/>${rings}
${spindle(150, 30, 50, 250, '#fff', 3)}${[90, 130, 170, 210].map((y) => `<ellipse cx="150" cy="${y}" rx="4" ry="7" fill="${WOOD}"/>`).join('')}
${spindle(192, 13, 50, 250, WOOD, 1.5)}
${parenStack(215, 40)}
${label(90, 50, 90, 24, 'Vessel', 'middle')}
${label(192, 52, 192, 24, 'Xylem fibre', 'middle')}
${label(150, 250, 150, 280, 'Tracheid', 'middle')}
${label(255, 150, 262, 150, 'Xylem|parenchyma|(the only|living part)')}
${text(392, 290, 'Mostly dead', { size: 17, anchor: 'end', bold: true })}`);
const plates = [110, 180].map((y) => `<line x1="70" y1="${y}" x2="130" y2="${y}" stroke="${INK}" stroke-width="4" stroke-dasharray="6 4"/>`).join('');
const comp = Array.from({ length: 5 }, (_, i) => `<rect x="132" y="${50 + i * 40}" width="20" height="40" rx="4" fill="${CYTO}" stroke="${INK}" stroke-width="1.3"/><circle cx="142" cy="${70 + i * 40}" r="4" fill="#5b3d7a"/>`).join('');
save('phloem', `
<rect x="70" y="50" width="60" height="200" fill="#fbe8cf" stroke="${INK}" stroke-width="1.8"/>${plates}
${comp}
${spindle(170, 12, 50, 250, WOOD, 1.5)}
${parenStack(195, 50)}
${label(100, 50, 100, 24, 'Sieve tube', 'middle')}
${label(170, 52, 215, 24, 'Phloem fibre', 'middle')}
${label(142, 250, 142, 280, 'Companion cell', 'middle')}
${label(76, 180, 62, 180, 'Sieve|plate', 'end')}
${label(245, 150, 262, 150, 'Phloem|parenchyma')}
${text(392, 290, 'Mostly living', { size: 17, anchor: 'end', bold: true })}`);

// Apical meristem (tips of a sapling, Fig. 3.3) and lateral meristem (ring in a trunk, Fig. 3.4).
const leafShape = (x, y, dx, dy, w = 12) => { const len = Math.hypot(dx, dy), nx = -dy / len * w, ny = dx / len * w; return `<path d="M${x} ${y} Q${x + dx / 2 + nx} ${y + dy / 2 + ny} ${x + dx} ${y + dy} Q${x + dx / 2 - nx} ${y + dy / 2 - ny} ${x} ${y}Z" fill="${LEAF}" fill-opacity="0.6" stroke="${INK}" stroke-width="1.5"/>`; };
save('apical', `<rect x="0" y="170" width="400" height="130" fill="#f3e6d3"/><line x1="0" y1="170" x2="400" y2="170" stroke="${ROOTC}" stroke-width="2"/>
<path d="M146 170 L146 50 Q150 36 154 50 L154 170Z" fill="#cfe5bd" stroke="${INK}" stroke-width="1.5"/>
${leafShape(146, 120, -60, -24)}${leafShape(154, 90, 60, -24)}${leafShape(146, 70, -46, -22)}
<path d="M146 170 Q120 200 96 240 M154 170 Q180 200 204 236 M150 172 L150 266" fill="none" stroke="${ROOTC}" stroke-width="3" stroke-linecap="round"/>
<circle cx="150" cy="46" r="11" fill="#e8574a" fill-opacity="0.35" stroke="#c0392b" stroke-width="2"/>
<circle cx="150" cy="266" r="11" fill="#e8574a" fill-opacity="0.35" stroke="#c0392b" stroke-width="2"/>
${arrow('M150 32 L150 10', '#c0392b', 3)}${arrow('M150 280 L150 298', '#c0392b', 3)}
${label(160, 46, 230, 40, 'Shoot apical|meristem')}
${label(160, 266, 230, 250, 'Root apical|meristem')}
${text(392, 140, 'Grows in length', { size: 17, anchor: 'end', bold: true })}`);
save('lateral', `
${[120, 104, 88, 72, 56, 40].map((r, i) => `<circle cx="140" cy="150" r="${r}" fill="${i === 0 ? '#8a6a44' : i % 2 ? '#f1dcb8' : '#e9cfa2'}" stroke="${INK}" stroke-width="${i === 0 ? 2 : 1}"/>`).join('')}
<circle cx="140" cy="150" r="112" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 4"/>
${[0, 1, 2, 3].map((i) => { const a = i * Math.PI / 2 + Math.PI / 4; return arrow(`M${140 + Math.cos(a) * 124} ${150 + Math.sin(a) * 124} L${140 + Math.cos(a) * 144} ${150 + Math.sin(a) * 144}`, '#c0392b', 3); }).join('')}
${label(252, 150, 290, 110, 'Lateral|meristem|(a ring)')}
${label(196, 150, 290, 200, 'Annual rings')}
${text(392, 290, 'Grows in girth', { size: 17, anchor: 'end', bold: true })}`);
console.log('drew plant-tissues diagrams');
