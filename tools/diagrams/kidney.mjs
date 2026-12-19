// Draws the Kidney lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 10 Figs. 5.13, 5.14;
// Class 7 Fig. 9.12). Run: node tools/diagrams/kidney.mjs  → lessons/kidney/public/img/diff/*.svg
import { saver, label, text, arrow, RED, BLUE, INK, PALE } from './kit.mjs';

const save = saver('kidney');
const KIDNEY = '#b8574a', URINE = '#e9c84a', TUBE = '#f3d9a6', LUNG = '#f3b3b0';

/** A centred label above or below its leader line (the line never runs through the words). */
const mlabel = (x1, y1, x2, y2, t) => {
  const lines = t.split('|'), below = y2 > y1;
  const y0 = below ? y2 + 19 : y2 - 6 - (lines.length - 1) * 21;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2}" y="${y0}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x2}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};

// 1. The urinary system, with either the two ureters or the one urethra picked out.
const kidneyShape = (cx, cy, flip) => {
  const s = flip ? -1 : 1;
  return `<path d="M${cx} ${cy - 50} C${cx - s * 44} ${cy - 50} ${cx - s * 46} ${cy + 50} ${cx} ${cy + 50} C${cx + s * 28} ${cy + 50} ${cx + s * 30} ${cy + 22} ${cx + s * 18} ${cy + 10} C${cx + s * 10} ${cy} ${cx + s * 10} ${cy - 4} ${cx + s * 18} ${cy - 14} C${cx + s * 30} ${cy - 28} ${cx + s * 26} ${cy - 50} ${cx} ${cy - 50}Z" fill="${KIDNEY}" stroke="${INK}" stroke-width="2"/>`;
};
const system = (pick) => {
  const u = pick === 'ureter';
  return `
${kidneyShape(110, 80, false)}${kidneyShape(290, 80, true)}
<g opacity="${u ? 1 : 0.3}">
<path d="M124 82 C150 120 168 160 180 196" fill="none" stroke="${INK}" stroke-width="${u ? 9 : 7}"/><path d="M124 82 C150 120 168 160 180 196" fill="none" stroke="${URINE}" stroke-width="${u ? 5 : 3}"/>
<path d="M276 82 C250 120 232 160 220 196" fill="none" stroke="${INK}" stroke-width="${u ? 9 : 7}"/><path d="M276 82 C250 120 232 160 220 196" fill="none" stroke="${URINE}" stroke-width="${u ? 5 : 3}"/>
</g>
<path d="M200 186 C236 186 248 210 240 234 C232 256 214 262 200 262 C186 262 168 256 160 234 C152 210 164 186 200 186Z" fill="#f2e1a8" stroke="${INK}" stroke-width="2"/>
<g opacity="${u ? 0.3 : 1}"><path d="M200 262 L200 296" stroke="${INK}" stroke-width="${u ? 9 : 11}"/><path d="M200 262 L200 296" stroke="${URINE}" stroke-width="${u ? 5 : 7}"/></g>
${u ? `${arrow('M140 120 L158 152', INK, 2.5)}${arrow('M260 120 L242 152', INK, 2.5)}` : arrow('M214 268 L214 292', INK, 2.5)}`;
};
save('ureter', `${system('ureter')}
${mlabel(110, 60, 110, 26, 'Kidney')}
${label(152, 130, 100, 190, 'Ureter:|kidney to|bladder', 'end')}
${label(236, 220, 254, 236, 'Urinary|bladder')}`);
save('urethra', `${system('urethra')}
${mlabel(110, 60, 110, 26, 'Kidney')}
${label(200, 282, 150, 266, 'Urethra:|out of body', 'end')}
${label(236, 220, 254, 236, 'Urinary|bladder')}`);

// 2. A nephron: filtration happens at the cup (Bowman's capsule), reabsorption along the tube.
const nephron = (pick) => {
  const f = pick === 'filter', r = pick === 'reabsorb';
  const tube = 'M112 104 C130 120 150 92 168 108 C186 124 196 100 196 128 L196 236 C196 262 236 262 236 236 L236 128 C236 104 256 112 270 100 C286 88 300 110 318 96 L340 96';
  return `
<path d="M340 30 L340 296" stroke="${INK}" stroke-width="16"/><path d="M340 30 L340 296" stroke="${TUBE}" stroke-width="12"/>
<g opacity="${f ? 0.35 : 1}"><path d="${tube}" fill="none" stroke="${INK}" stroke-width="${r ? 16 : 13}"/><path d="${tube}" fill="none" stroke="${TUBE}" stroke-width="${r ? 12 : 9}"/></g>
<path d="M214 250 L214 120 C214 100 230 96 250 90" fill="none" stroke="${RED}" stroke-width="2.5" opacity="${r ? 1 : 0.5}"/>
<path d="M178 124 L178 250 C178 276 254 276 254 250 L254 140" fill="none" stroke="${BLUE}" stroke-width="2.5" opacity="${r ? 1 : 0.5}"/>
<g opacity="${r ? 0.35 : 1}">
<path d="M90 40 A44 44 0 1 0 128 108" fill="${PALE}" stroke="${INK}" stroke-width="2.5"/>
<path d="M0 58 L60 70" stroke="${RED}" stroke-width="5"/><path d="M60 92 L0 108" stroke="${RED}" stroke-width="4" opacity="0.8"/>
<path d="M62 72 C70 50 100 50 104 66 C108 82 84 84 90 96 C96 108 118 100 112 84 C106 66 74 100 62 92" fill="none" stroke="${RED}" stroke-width="4"/>
</g>
${f ? `${arrow('M96 80 L118 66', INK, 2)}${arrow('M84 100 L100 118', INK, 2)}` : ''}
${r ? `${arrow('M196 160 L182 160', INK, 2)}${arrow('M236 190 L250 190', INK, 2)}${arrow('M196 210 L182 210', INK, 2)}` : ''}`;
};
save('filtration', `${nephron('filter')}
${mlabel(80, 96, 85, 196, 'Glomerulus:|blood capillaries')}
${label(68, 45, 150, 24, 'Bowman’s capsule')}
${label(110, 76, 150, 64, 'Liquid filtered|out of blood')}`);
save('reabsorption', `${nephron('reabsorb')}
${label(178, 210, 160, 200, 'Taken back:|glucose,|amino acids,|salts, water', 'end')}
${mlabel(286, 96, 250, 50, 'Tube of nephron')}
${label(340, 284, 300, 286, 'Urine', 'end')}`);

// 3. Alveoli in the lungs and a nephron in the kidney: both a thin wall wrapped in blood capillaries.
save('alveoli', `
<path d="M20 30 L120 110" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M20 30 L120 110" stroke="#e9dccb" stroke-width="9" stroke-linecap="round"/>
${[[150, 120], [190, 104], [176, 152], [216, 140], [140, 166], [210, 186], [250, 120], [252, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="${LUNG}" stroke="${INK}" stroke-width="1.5"/>`).join('')}
${[[150, 120], [190, 104], [176, 152], [216, 140], [140, 166], [210, 186], [250, 120], [252, 166]].map(([x, y], i) => `<path d="M${x - 24} ${y + 6} Q${x - 6} ${y - 20} ${x + 10} ${y - 2} T${x + 24} ${y - 8}" fill="none" stroke="${i % 2 ? BLUE : RED}" stroke-width="2"/>`).join('')}
${arrow('M300 70 L262 104', RED, 3)}${arrow('M262 190 L300 226', BLUE, 3)}
${text(306, 66, 'Oxygen in', { size: 17 })}${text(306, 246, 'CO₂ out', { size: 17 })}
${label(60, 62, 70, 30, 'Air tube')}
${mlabel(140, 192, 110, 262, 'Air sacs (alveoli)')}
${label(232, 172, 300, 160, 'Capillary|net')}`);
save('nephron', `${nephron('plain')}
${label(68, 45, 150, 24, 'Bowman’s capsule')}
${mlabel(80, 96, 70, 150, 'Glomerulus')}
${label(196, 230, 110, 230, 'Coiled|tube', 'end')}
${label(340, 284, 300, 286, 'Urine (urea)', 'end')}`);
console.log('drew kidney diagrams');
