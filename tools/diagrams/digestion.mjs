// Draws the Digestion lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 7 Figs. 9.3-9.5, Class 10 Fig. 5.6).
// Run: node tools/diagrams/digestion.mjs  → lessons/digestion/public/img/diff/*.svg
import { saver, label, text, arrow, RED, BLUE, INK, MUSCLE, PALE } from './kit.mjs';

const save = saver('digestion');
const LINING = '#f2a99a', STOOL = '#9a6b3f', BILE = '#6f9b3a', PANC = '#f1cf6b', LIVER = '#a9533f';

/** A centred label above or below its leader line (the line never runs through the words). */
const mlabel = (x1, y1, x2, y2, t) => {
  const lines = t.split('|'), below = y2 > y1;
  const y0 = below ? y2 + 19 : y2 - 6 - (lines.length - 1) * 21;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2}" y="${y0}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x2}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};
/** A piece of gut cut open along its length: wall, inner space, open ends. */
const gut = (top, bottom) => `<rect x="20" y="${top}" width="360" height="${bottom - top}" fill="${PALE}"/>
<rect x="20" y="${top}" width="360" height="12" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.5"/>
<rect x="20" y="${bottom - 12}" width="360" height="12" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.5"/>`;

// 1. Small intestine (narrow, lined with villi) and large intestine (wide, absorbs water), drawn to one scale.
const villi = (y, dir) => Array.from({ length: 22 }, (_, i) => {
  const x = 32 + i * 16;
  return `<path d="M${x - 5} ${y} L${x - 5} ${y + dir * 14} A5 5 0 0 ${dir > 0 ? 0 : 1} ${x + 5} ${y + dir * 14} L${x + 5} ${y}" fill="${LINING}" stroke="#a5503f" stroke-width="1"/>`;
}).join('');
save('small-intestine', `${gut(118, 182)}${villi(130, 1)}${villi(170, -1)}
${arrow('M60 150 L340 150', '#b27b2c', 2.5)}
${label(144, 140, 120, 56, 'Villi: finger-like|projections')}
${label(250, 118, 266, 56, 'Narrow tube')}
${mlabel(200, 182, 200, 222, 'Food digested and|absorbed into blood')}`);
save('large-intestine', `${gut(84, 216)}
${[[80, 150, 26, 18], [150, 140, 22, 16], [230, 156, 30, 20], [310, 146, 24, 17]].map(([x, y, rx, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${STOOL}" stroke="#6b4626" stroke-width="1.2"/>`).join('')}
${arrow('M118 98 L118 62', BLUE, 3)}${arrow('M270 98 L270 62', BLUE, 3)}${arrow('M190 202 L190 238', BLUE, 3)}
${text(394, 30, 'Water and salts taken in', { size: 18, anchor: 'end' })}
${label(310, 146, 330, 262, 'Undigested food|becomes stool', 'end')}
${label(40, 84, 56, 40, 'Wide tube')}
${label(40, 216, 56, 262, 'No villi')}`);

// 2. Digestion in the mouth and in the stomach.
save('mouth', `
<ellipse cx="170" cy="150" rx="112" ry="82" fill="#e9a99c" stroke="${INK}" stroke-width="2"/>
<ellipse cx="170" cy="152" rx="90" ry="62" fill="#7a2f2f" stroke="${INK}" stroke-width="1.5"/>
${Array.from({ length: 8 }, (_, i) => { const x = 110 + i * 17; return `<rect x="${x - 7}" y="96" width="15" height="${i === 0 || i === 7 ? 14 : 20}" rx="3" fill="#fbfaf3" stroke="${INK}" stroke-width="1"/>`; }).join('')}
${Array.from({ length: 8 }, (_, i) => { const x = 110 + i * 17; return `<rect x="${x - 7}" y="${i === 0 || i === 7 ? 194 : 188}" width="15" height="${i === 0 || i === 7 ? 14 : 20}" rx="3" fill="#fbfaf3" stroke="${INK}" stroke-width="1"/>`; }).join('')}
<path d="M112 186 C112 140 228 140 228 186 Z" fill="#e7787a" stroke="${INK}" stroke-width="1.5"/>
<circle cx="150" cy="150" r="9" fill="#e9dcb4" stroke="${INK}"/><circle cx="182" cy="146" r="7" fill="#e9dcb4" stroke="${INK}"/>
${[[132, 132], [204, 134], [166, 128]].map(([x, y]) => `<path d="M${x} ${y - 7} Q${x + 5} ${y} ${x} ${y + 3} Q${x - 5} ${y} ${x} ${y - 7}Z" fill="#bfe1f5" stroke="${BLUE}" stroke-width="1"/>`).join('')}
${label(212, 104, 300, 40, 'Teeth|crush food')}
${label(204, 134, 296, 140, 'Saliva:|salivary|amylase')}
${mlabel(170, 172, 170, 248, 'Tongue mixes food with saliva')}`);
save('stomach', `
<path d="M160 0 L160 76" stroke="${INK}" stroke-width="34" fill="none"/><path d="M160 0 L160 76" stroke="${MUSCLE}" stroke-width="30" fill="none"/>
<path d="M290 206 L400 206" stroke="${INK}" stroke-width="30" fill="none"/><path d="M290 206 L400 206" stroke="${MUSCLE}" stroke-width="26" fill="none"/>
<path id="st" d="M128 70 C70 90 60 190 108 236 C160 278 262 262 302 216 C322 192 302 170 272 180 C242 190 212 190 202 160 C192 130 212 100 192 80 C177 66 152 62 128 70 Z" fill="none" stroke="${INK}" stroke-width="18"/>
<path d="M128 70 C70 90 60 190 108 236 C160 278 262 262 302 216 C322 192 302 170 272 180 C242 190 212 190 202 160 C192 130 212 100 192 80 C177 66 152 62 128 70 Z" fill="${PALE}" stroke="${MUSCLE}" stroke-width="14"/>
<path d="M160 0 L160 86" stroke="${PALE}" stroke-width="14" fill="none"/><path d="M296 206 L400 206" stroke="${PALE}" stroke-width="12" fill="none"/>
${[[110, 150], [140, 200], [190, 226], [240, 228], [120, 110]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#d9a35b"/>`).join('')}
${label(172, 30, 196, 26, 'Food pipe')}
${label(212, 128, 236, 92, 'Gastric juice:|acid, pepsin,|mucus')}
${mlabel(150, 262, 110, 268, 'Muscular wall churns food').replace('text-anchor="middle"', 'text-anchor="start"').replace(/x="110"/g, 'x="16"')}
${text(394, 246, 'To small intestine', { size: 17, anchor: 'end' })}`);

// 3. Bile (from the liver) and pancreatic juice (from the pancreas), both poured into the small intestine.
const intestine = `${gut(206, 266)}`;
save('bile', `
<path d="M30 40 C80 14 250 14 300 44 C290 90 220 120 120 116 C60 112 26 86 30 40Z" fill="${LIVER}" stroke="${INK}" stroke-width="2"/>
<path d="M190 116 L190 210" stroke="${INK}" stroke-width="10"/><path d="M190 116 L190 212" stroke="${BILE}" stroke-width="6"/>
${intestine}
<circle cx="110" cy="236" r="18" fill="#f4e08a" stroke="#a88d1c" stroke-width="1.5"/>
${arrow('M140 236 L172 236', INK, 2)}
${[[214, 228], [232, 244], [250, 226], [268, 242], [288, 230], [306, 246]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#f4e08a" stroke="#a88d1c" stroke-width="1.2"/>`).join('')}
${text(170, 70, 'Liver', { anchor: 'middle', bold: true, color: '#fff' })}
${label(190, 160, 220, 150, 'Bile')}
${mlabel(110, 254, 110, 270, 'Big fat drop')}
${mlabel(268, 248, 280, 270, 'Small droplets')}`);
save('pancreatic', `
<path d="M150 70 C190 40 290 40 340 66 C360 82 340 104 300 100 C250 96 220 112 190 126 C160 136 132 100 150 70Z" fill="${PANC}" stroke="${INK}" stroke-width="2"/>
<path d="M190 124 L190 210" stroke="${INK}" stroke-width="10"/><path d="M190 124 L190 212" stroke="#f6e7b0" stroke-width="6"/>
${intestine}
${arrow('M206 236 L290 236', INK, 2)}
${text(250, 74, 'Pancreas', { anchor: 'middle', bold: true })}
${label(190, 160, 220, 150, 'Pancreatic juice:|trypsin, lipase')}
${text(110, 242, 'Protein, fats', { size: 17, anchor: 'middle' })}
${text(340, 242, 'Simpler', { size: 17, anchor: 'middle' })}
${mlabel(60, 266, 120, 270, 'Trypsin digests proteins; lipase, fats').replace('text-anchor="middle"', 'text-anchor="start"').replace(/x="120"/g, 'x="16"').replace(/<line[^>]+>|<circle[^>]+>/g, '')}`);
console.log('drew digestion diagrams');
