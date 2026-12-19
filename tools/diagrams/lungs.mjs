// Draws the Lungs lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 7 Figs. 9.10, 9.11, 9.13;
// Class 10 Fig. 5.8). Run: node tools/diagrams/lungs.mjs  → lessons/lungs/public/img/diff/*.svg
import { saver, label, text, arrow, RED, BLUE, INK, MUSCLE, BONE } from './kit.mjs';

const save = saver('lungs');
const LUNG = '#f3b3b0', AIR = '#3f73c8', OUT = '#7d7d7d', SUN = '#f2c230';

/** A centred label above or below its leader line (the line never runs through the words). */
const mlabel = (x1, y1, x2, y2, t) => {
  const lines = t.split('|'), below = y2 > y1;
  const y0 = below ? y2 + 19 : y2 - 6 - (lines.length - 1) * 21;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2}" y="${y0}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x2}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};

/** The chest seen from the front: windpipe, two lungs, ribs and the diaphragm, breathing in or out. */
const chest = (inhale) => {
  const w = inhale ? 100 : 86, lungRx = inhale ? 50 : 42, lungCy = inhale ? 150 : 142, lungRy = inhale ? 74 : 60;
  const dia = inhale ? 'M96 240 Q200 222 304 240' : 'M110 240 Q200 166 290 240';
  const ribs = [96, 124, 152, 180].map((y, i) => {
    const drop = inhale ? 6 + i * 2 : 22 + i * 3;
    return `<path d="M200 ${y} Q${200 - w * 0.7} ${y - 10} ${200 - w} ${y + drop}" fill="none" stroke="#b9a57a" stroke-width="5" stroke-linecap="round"/>` +
      `<path d="M200 ${y} Q${200 + w * 0.7} ${y - 10} ${200 + w} ${y + drop}" fill="none" stroke="#b9a57a" stroke-width="5" stroke-linecap="round"/>`;
  }).join('');
  return `
<path d="M${200 - w - 6} 90 Q${200 - w - 14} 170 ${200 - w + 2} 244 L${200 + w - 2} 244 Q${200 + w + 14} 170 ${200 + w + 6} 90 Q200 62 ${200 - w - 6} 90Z" fill="#fbf4ec" stroke="${INK}" stroke-width="2"/>
<ellipse cx="${200 - lungRx - 10}" cy="${lungCy}" rx="${lungRx}" ry="${lungRy}" fill="${LUNG}" stroke="${INK}" stroke-width="1.5"/>
<ellipse cx="${200 + lungRx + 10}" cy="${lungCy}" rx="${lungRx}" ry="${lungRy}" fill="${LUNG}" stroke="${INK}" stroke-width="1.5"/>
<rect x="193" y="20" width="14" height="70" fill="#e9dccb" stroke="${INK}" stroke-width="1.5"/>
<path d="M196 88 L${200 - lungRx} ${lungCy - 30} M204 88 L${200 + lungRx} ${lungCy - 30}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
${ribs}
<path d="${dia}" fill="none" stroke="#c0503c" stroke-width="6" stroke-linecap="round"/>
${inhale
    ? `${arrow('M230 10 L230 60', AIR, 4)}${arrow('M200 234 L200 268', INK, 3)}${arrow('M84 160 L58 160', INK, 3)}${arrow('M316 160 L342 160', INK, 3)}`
    : `${arrow('M230 64 L230 14', OUT, 4)}${arrow('M200 220 L200 186', INK, 3)}${arrow('M52 160 L84 160', INK, 3)}${arrow('M348 160 L316 160', INK, 3)}`}`;
};
save('inhalation', `${chest(true)}
${text(394, 30, 'Air drawn in', { anchor: 'end' })}
${text(6, 30, 'Ribs move')}${text(6, 51, 'up and out')}
${text(200, 292, 'Diaphragm moves down', { anchor: 'middle' })}`);
save('exhalation', `${chest(false)}
${text(394, 30, 'Air forced out', { anchor: 'end' })}
${text(6, 30, 'Ribs move')}${text(6, 51, 'down and in')}
${text(200, 292, 'Diaphragm moves up', { anchor: 'middle' })}`);

// 2. Breathing (air moving in and out of the lungs) and respiration (food broken down in every cell).
save('breathing', `${chest(true).replace(/<path d="M(84|316) 160[^>]+>/g, '').replace(/<path d="M200 234[^>]+>/, '')}
${arrow('M174 12 L174 60', AIR, 4)}${arrow('M226 60 L226 12', OUT, 4)}
${text(156, 32, 'Oxygen in', { anchor: 'end' })}
${text(246, 26, 'Carbon dioxide', { size: 17 })}${text(246, 46, 'out', { size: 17 })}
${mlabel(140, 160, 60, 270, 'Lungs')}
${mlabel(260, 236, 330, 270, 'Diaphragm')}`);
save('respiration', `
<path d="M60 70 Q50 40 120 36 L300 40 Q356 44 350 110 L346 220 Q340 262 280 262 L110 258 Q56 254 58 200Z" fill="#f4f0e2" stroke="${INK}" stroke-width="2"/>
<circle cx="110" cy="200" r="22" fill="#d9c7e8" stroke="${INK}" stroke-width="1.5"/>
<ellipse cx="220" cy="150" rx="62" ry="30" fill="#f6c9a8" stroke="${INK}" stroke-width="1.8"/>
<path d="M170 150 q10 -18 20 0 q10 18 20 0 q10 -18 20 0 q10 18 20 0 q10 -18 20 0" fill="none" stroke="#b5694a" stroke-width="1.5"/>
${arrow('M24 110 L150 140', BLUE, 3)}${arrow('M24 170 L150 156', '#7bb661', 3)}
${arrow('M282 150 L382 128', OUT, 3)}
<path d="M220 108 l6 -16 l6 16 l16 -6 l-10 14 l16 6 l-18 2 l4 16 l-12 -10 l-10 12 l0 -16 l-16 -2 l14 -8 l-10 -14z" fill="${SUN}" stroke="#a37d00" stroke-width="1"/>
${text(6, 100, 'Glucose', { size: 17 })}${text(6, 196, 'Oxygen', { size: 17 })}
${text(394, 104, 'CO₂ + water', { size: 17, anchor: 'end' })}
${text(206, 100, 'Energy', { bold: true, anchor: 'end' })}
${mlabel(220, 176, 250, 270, 'Mitochondrion')}
${mlabel(110, 214, 110, 262, 'Nucleus')}
${label(330, 41, 350, 18, 'Cell')}`);

// 3. Aerobic and anaerobic respiration: the pathways of the book's Fig. 5.8, with the energy released drawn to scale.
const box = (x, y, w, t, sub, fill = '#fff') => `<rect x="${x}" y="${y}" width="${w}" height="44" rx="8" fill="${fill}" stroke="${INK}" stroke-width="1.8"/>` +
  text(x + w / 2, y + (sub ? 20 : 28), t, { size: 18, anchor: 'middle' }) + (sub ? text(x + w / 2, y + 38, sub, { size: 16, anchor: 'middle' }) : '');
const energy = (h) => `<rect x="346" y="${266 - h}" width="34" height="${h}" fill="${SUN}" stroke="${INK}" stroke-width="1.5"/>${text(363, 290, 'Energy', { size: 16, anchor: 'middle' })}`;
save('aerobic', `
${box(20, 14, 170, 'Glucose', '(6 carbons)')}
${arrow('M105 60 L105 98')}${text(116, 84, 'in cytoplasm', { size: 16 })}
${box(20, 100, 170, 'Pyruvate', '(3 carbons)')}
${arrow('M105 146 L105 196', RED)}${text(116, 166, 'oxygen used,', { size: 16, color: RED })}${text(116, 184, 'in mitochondria', { size: 16, color: RED })}
${box(10, 198, 280, 'Carbon dioxide + water', '', '#eef6fc')}
${energy(240)}${arrow('M290 220 L340 220', SUN, 3)}
${text(340, 20, 'A lot', { size: 17, anchor: 'end', bold: true })}`);
save('anaerobic', `
${box(20, 14, 170, 'Glucose', '(6 carbons)')}
${arrow('M105 60 L105 98')}${text(116, 84, 'in cytoplasm', { size: 16 })}
${box(20, 100, 170, 'Pyruvate', '(3 carbons)')}
${text(200, 128, 'no oxygen', { size: 16, color: BLUE })}
${arrow('M70 146 L70 196', BLUE)}${arrow('M160 146 L230 196', BLUE)}
${box(4, 198, 150, 'Ethanol + CO₂', 'in yeast', '#eef6fc')}${box(166, 198, 150, 'Lactic acid', 'in muscles', '#eef6fc')}
${energy(14)}
${text(394, 236, 'Little', { size: 17, anchor: 'end', bold: true })}`);

// 4. Air breathed in and air breathed out, tested with lime water (Class 7 Fig. 9.11) and their gases (Fig. 9.13).
const testTube = (milky) => `
<path d="M70 70 L70 250 A30 30 0 0 0 130 250 L130 70" fill="none" stroke="${INK}" stroke-width="2.5"/>
<path d="M73 150 L127 150 L127 250 A27 27 0 0 1 73 250Z" fill="${milky ? '#e9e9e4' : '#eaf5fb'}"/>
<line x1="73" y1="150" x2="127" y2="150" stroke="${INK}" stroke-width="1"/>
<line x1="100" y1="46" x2="100" y2="250" stroke="${INK}" stroke-width="5"/>
${[[92, 236], [108, 220], [96, 198], [106, 178], [94, 162]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="${INK}" stroke-width="1"/>`).join('')}`;
const gases = (o2, co2) => `${text(180, 110, 'Oxygen:', { size: 18 })}${text(394, 110, o2, { anchor: 'end', bold: true })}
${text(180, 150, 'Carbon dioxide:', { size: 18 })}${text(394, 174, co2, { anchor: 'end', bold: true })}`;
save('inhaled', `${testTube(false)}
${arrow('M100 6 L100 40', BLUE, 4)}${text(116, 30, 'Air we breathe in, pumped', { size: 17 })}
${gases('nearly 21%', 'nearly 0.04%')}
${label(118, 214, 186, 240, 'Lime water|stays clear')}`);
save('exhaled', `${testTube(true)}
${arrow('M100 6 L100 40', OUT, 4)}${text(116, 30, 'Air we breathe out', { size: 17 })}
${gases('nearly 16–17%', 'nearly 4–5%')}
${label(118, 214, 186, 240, 'Lime water|turns milky')}`);
console.log('drew lungs diagrams');
