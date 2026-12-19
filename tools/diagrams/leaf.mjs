// Draws the Leaf lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 6 Fig. 2.4 leaf venation,
// Class 10 Fig. 5.1 leaf section and Fig. 5.3 stomata), not copies of them.
// Run from atelier/: node tools/diagrams/leaf.mjs  → lessons/leaf/public/img/diff/*.svg
import { saver, label, text, arrow, INK, LEAF, LEAF_PALE, BLUE, RED } from './kit.mjs';

const save = saver('leaf');
const VEIN = '#3d7a2a';

// 1. Dicot leaf (net veins) and monocot leaf (parallel veins), same scale.
const sideVeins = [140, 172, 204, 236, 268, 296].map((x, i) => {
  const y = 150 - (x - 110) * 0.04;
  const up = 64 + i * 6, down = 238 - i * 6;
  return `<path d="M${x} ${y} Q${x + 18} ${y - 40} ${x + 40} ${Math.max(up, 86 + i * 4)}" fill="none" stroke="${VEIN}" stroke-width="1.8"/>` +
    `<path d="M${x} ${y} Q${x + 18} ${y + 40} ${x + 40} ${Math.min(down, 214 - i * 4)}" fill="none" stroke="${VEIN}" stroke-width="1.8"/>`;
}).join('');
// small cross-veins between the side veins make the net
const net = [];
for (let i = 0; i < 5; i++) {
  const x = 156 + i * 32;
  net.push(`M${x} 120 l14 -10 M${x + 4} 104 l12 6 M${x} 180 l14 10 M${x + 4} 196 l12 -6 M${x + 8} 132 l10 4 M${x + 8} 168 l10 -4`);
}
save('dicot', `
<clipPath id="blade"><path d="M110 150 C124 76 252 58 338 140 C252 226 124 222 110 150Z"/></clipPath>
<path d="M110 150 C124 76 252 58 338 140 C252 226 124 222 110 150Z" fill="${LEAF_PALE}"/>
<g clip-path="url(#blade)">${sideVeins}<path d="${net.join(' ')}" fill="none" stroke="${VEIN}" stroke-width="1"/></g>
<path d="M110 150 C124 76 252 58 338 140 C252 226 124 222 110 150Z" fill="none" stroke="${INK}" stroke-width="2"/>
<path d="M34 170 L110 150" stroke="${VEIN}" stroke-width="6" stroke-linecap="round"/>
<path d="M110 150 L336 141" stroke="${VEIN}" stroke-width="3.5"/>
${label(188, 110, 40, 40, 'Net of veins|(reticulate)')}
${label(300, 142, 320, 244, 'Midrib')}
${label(64, 162, 40, 244, 'Petiole')}
${label(290, 108, 385, 40, 'Broad blade', 'end')}`);

const pv = [-2, -1, 0, 1, 2].map((k) => `<path d="M62 ${158 + k * 7} Q220 ${139 + k * 5} 380 125" fill="none" stroke="${VEIN}" stroke-width="${k === 0 ? 2.6 : 1.5}"/>`).join('');
save('monocot', `
<rect x="40" y="30" width="18" height="262" fill="#cfe5bd" stroke="${INK}" stroke-width="1.8"/>
<path d="M34 150 L64 140 L64 262 L34 270Z" fill="${LEAF}" fill-opacity="0.55" stroke="${INK}" stroke-width="1.8"/>
<path d="M62 138 C160 120 300 112 384 124 C300 138 160 176 62 178Z" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="2"/>
${pv}
${label(200, 142, 150, 60, 'Parallel veins')}
${label(330, 125, 385, 214, 'Long, narrow|blade', 'end')}
${label(62, 230, 100, 250, 'Leaf base|round the stem')}`);

// 2. Open and closed stoma (after NCERT Class 10 Fig. 5.3).
const stoma = (open) => {
  const O = open ? 67 : 46, I = open ? 21 : 1.5; // how far the outer and inner walls bow out at the middle
  const co = 140 - O / 0.75, ci = 140 - I / 0.75;
  const cell = (s) => `<path d="M140 55 C${140 + s * (co - 140)} 62 ${140 + s * (co - 140)} 238 140 245 C${140 + s * (ci - 140)} 212 ${140 + s * (ci - 140)} 88 140 55Z" fill="${open ? '#cfe5bd' : '#e2eed8'}" stroke="${INK}" stroke-width="2"/>`;
  const dots = [];
  for (const s of [-1, 1]) for (const y of [92, 120, 150, 180, 208]) {
    const f = Math.sqrt(Math.max(0, 1 - ((y - 150) / 98) ** 2));
    dots.push(`<ellipse cx="${140 + s * ((O + I) / 2) * f}" cy="${y}" rx="6" ry="4" fill="${LEAF}" stroke="${VEIN}"/>`);
  }
  return `<rect x="20" y="20" width="236" height="262" rx="10" fill="#f3f8ee" stroke="${INK}" stroke-width="1.5"/>
<ellipse cx="140" cy="150" rx="${O + 26}" ry="112" fill="none" stroke="${INK}" stroke-width="1.3"/>
<path d="M140 38 V20 M${140 - O - 18} 90 L20 64 M${140 - O - 18} 210 L20 238 M${140 + O + 18} 90 L256 64 M${140 + O + 18} 210 L256 238 M140 262 V282" stroke="${INK}" stroke-width="1.3"/>
${open ? `<path d="M140 55 C${ci} 88 ${ci} 212 140 245 C${280 - ci} 212 ${280 - ci} 88 140 55Z" fill="#fff"/>` : ''}
${cell(-1)}${cell(1)}${dots.join('')}`;
};
save('stoma-open', `${stoma(true)}
${label(196, 92, 262, 52, 'Guard cell|(swollen)')}
${label(140, 150, 262, 150, 'Open pore')}
${label(194, 208, 262, 236, 'Chloroplast')}
`);
save('stoma-closed', `${stoma(false)}
${label(172, 92, 262, 52, 'Guard cell|(shrunk)')}
${label(141, 150, 262, 150, 'Pore closed')}
${label(173, 208, 262, 236, 'Chloroplast')}`);

// 3. Leaf cut across (after NCERT Class 10 Fig. 5.1), with the upper or the lower epidermis picked out.
const section = (pick) => {
  const hi = (part) => (part === pick ? 1 : 0.3);
  const L = 16, R = 256;
  const upper = Array.from({ length: 11 }, (_, i) => `<rect x="${L + i * 22}" y="48" width="22" height="20" fill="#f7fbf2" stroke="${INK}" stroke-width="1.4"/>`).join('');
  const pal = Array.from({ length: 13 }, (_, i) => { const x = L + 2 + i * 18.4; return `<rect x="${x}" y="70" width="16" height="62" rx="6" fill="#d4ebc2" stroke="${INK}" stroke-width="1.1"/>` + [80, 96, 112, 124].map((y, j) => `<circle cx="${x + (j % 2 ? 10 : 6)}" cy="${y}" r="2.6" fill="${LEAF}"/>`).join(''); }).join('');
  const spongy = [[30, 152], [62, 162], [120, 150], [156, 170], [190, 150], [228, 166], [36, 196], [110, 196], [150, 206], [206, 198], [240, 200], [176, 186]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="11" fill="#e3f1d6" stroke="${INK}" stroke-width="1.1"/><circle cx="${x - 4}" cy="${y}" r="2.4" fill="${LEAF}"/>`).join('');
  const lower = Array.from({ length: 11 }, (_, i) => (i === 6 ? '' : `<rect x="${L + i * 22}" y="222" width="22" height="18" fill="#f7fbf2" stroke="${INK}" stroke-width="1.4"/>`)).join('');
  const guard = `<ellipse cx="${L + 6 * 22 + 6}" cy="231" rx="6" ry="9" fill="#cfe5bd" stroke="${INK}" stroke-width="1.4"/><ellipse cx="${L + 6 * 22 + 16}" cy="231" rx="6" ry="9" fill="#cfe5bd" stroke="${INK}" stroke-width="1.4"/>`;
  return `
<g opacity="${hi('upper')}"><rect x="${L}" y="42" width="${R - L}" height="6" fill="#f3d36b" stroke="${INK}" stroke-width="1"/>${upper}</g>
<g opacity="0.45">${pal}${spongy}
<circle cx="88" cy="188" r="20" fill="#fff" stroke="${INK}" stroke-width="1.4"/><circle cx="88" cy="181" r="9" fill="${BLUE}" fill-opacity="0.5"/><circle cx="88" cy="199" r="6" fill="${RED}" fill-opacity="0.45"/></g>
<g opacity="${hi('lower')}">${lower}${guard}<rect x="${L}" y="240" width="${R - L}" height="3" fill="#f3d36b"/></g>
<line x1="${L}" y1="42" x2="${L}" y2="243" stroke="${INK}" stroke-width="1.2" opacity="0.5"/><line x1="${R}" y1="42" x2="${R}" y2="243" stroke="${INK}" stroke-width="1.2" opacity="0.5"/>`;
};
save('upper', `${section('upper')}
${arrow('M60 6 L60 36', '#e0a400', 3)}${arrow('M120 6 L120 36', '#e0a400', 3)}${arrow('M180 6 L180 36', '#e0a400', 3)}
${label(236, 45, 262, 22, 'Waxy cuticle')}
${label(236, 58, 262, 76, 'Upper|epidermis')}
${label(160, 100, 262, 150, 'Light passes|through to the|food cells')}`);
save('lower', `${section('lower')}
${arrow('M170 292 L162 252', BLUE, 2.5)}${arrow('M154 252 L138 290', RED, 2.5)}
${label(236, 231, 262, 222, 'Lower|epidermis')}
${label(160, 236, 262, 284, 'Stoma (pore)')}
${text(14, 270, 'Gases pass', { size: 16 })}${text(14, 290, 'in and out', { size: 16 })}`);

// 4. Photosynthesis and respiration in a leaf: the same leaf, opposite arrows.
const leaf = `<path d="M130 160 C142 100 238 86 302 150 C238 216 142 214 130 160Z" fill="${LEAF_PALE}" stroke="${INK}" stroke-width="2"/>
<path d="M92 196 L130 160 L300 151" fill="none" stroke="${VEIN}" stroke-width="3"/>
${[160, 190, 220, 250].map((x) => `<path d="M${x} 158 l18 -24 M${x} 158 l18 24" stroke="${VEIN}" stroke-width="1.5"/>`).join('')}`;
const sun = `<circle cx="46" cy="48" r="20" fill="#f6c945" stroke="#c99a12" stroke-width="1.5"/>${Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return `<line x1="${46 + Math.cos(a) * 26}" y1="${48 + Math.sin(a) * 26}" x2="${46 + Math.cos(a) * 36}" y2="${48 + Math.sin(a) * 36}" stroke="#c99a12" stroke-width="2.5"/>`; }).join('')}`;
save('photosynthesis', `${sun}${leaf}
${arrow('M76 72 L150 128', '#e0a400', 3)}
${arrow('M20 152 L118 152', INK, 3)}${text(14, 140, 'Carbon dioxide', { size: 17 })}
${arrow('M40 268 L88 204', BLUE, 3)}${text(14, 292, 'Water (from roots)', { size: 17 })}
${arrow('M270 112 L330 60', INK, 3)}${text(390, 48, 'Oxygen out', { size: 17, anchor: 'end' })}
${text(222, 166, 'Glucose', { size: 17, anchor: 'middle', bold: true })}
${text(90, 30, 'Sunlight', { size: 17 })}
${label(250, 180, 284, 250, 'Chlorophyll|(green)')}`);
save('respiration', `${leaf}
${arrow('M20 152 L118 152', INK, 3)}${text(14, 140, 'Oxygen in', { size: 17 })}
${arrow('M270 112 L330 60', INK, 3)}${text(390, 48, 'Carbon dioxide out', { size: 17, anchor: 'end' })}
${arrow('M276 196 L330 244', RED, 3)}${text(390, 270, 'Energy released', { size: 17, anchor: 'end' })}
${text(222, 166, 'Glucose', { size: 17, anchor: 'middle', bold: true })}
${text(14, 48, 'Day and night,', { size: 17 })}${text(14, 68, 'in every living cell', { size: 17 })}
${text(14, 280, 'No light needed', { size: 17 })}`);
console.log('drew leaf diagrams');
