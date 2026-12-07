// Draws the Heart lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT Class 10 figures (not copies of them).
// Run: node tools/diagrams/heart.mjs  → lessons/heart/public/img/diff/*.svg
import { mkdirSync, writeFileSync } from 'node:fs';

const out = 'lessons/heart/public/img/diff';
mkdirSync(out, { recursive: true });
const RED = '#d8473c', BLUE = '#3f73c8', INK = '#1a1a1a', MUSCLE = '#f4c9ae', PALE = '#fbeee4';
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" font-family="Arial, Helvetica, sans-serif" font-size="19" fill="${INK}">
<rect width="400" height="300" fill="#fff"/>
<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>
${body}</svg>`;
/** A label with a leader line from (x1,y1) on the drawing to the text at (x2,y2). */
const label = (x1, y1, x2, y2, text, anchor = 'start') => {
  const lines = text.split('|');
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2 + (anchor === 'start' ? 5 : anchor === 'end' ? -5 : 0)}" y="${y2 + 5 - (lines.length - 1) * 9}" text-anchor="${anchor}">${lines.map((l, i) => `<tspan x="${x2 + (anchor === 'start' ? 5 : anchor === 'end' ? -5 : 0)}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};
const arrow = (d, color, w = 3) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" marker-end="url(#ar)" stroke-linecap="round" stroke-linejoin="round"/>`;
const title = () => '';
const save = (name, body) => writeFileSync(`${out}/${name}.svg`, svg(body));

// 1. Artery and vein, cut across. An artery: thick elastic muscular wall, narrow space. A vein: thin wall, wide space, and valves.
save('artery', `
<circle cx="135" cy="138" r="98" fill="${PALE}" stroke="${INK}" stroke-width="2"/>
<circle cx="135" cy="138" r="84" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.5"/>
${Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return `<line x1="${135 + Math.cos(a) * 46}" y1="${138 + Math.sin(a) * 46}" x2="${135 + Math.cos(a) * 80}" y2="${138 + Math.sin(a) * 80}" stroke="#d99a7a" stroke-width="1"/>`; }).join('')}
<circle cx="135" cy="138" r="44" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
<circle cx="135" cy="138" r="36" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>
${label(205, 85, 248, 52, 'Thick, elastic|muscular wall')}
${label(150, 140, 248, 150, 'Narrow space|(lumen)')}
${label(225, 178, 248, 232, 'Outer coat')}
${title('Artery, cut across')}`);
save('vein', `
<path d="M40 140 C40 78 92 52 132 56 C185 60 214 96 210 142 C206 192 170 222 122 220 C72 218 40 192 40 140Z" fill="${PALE}" stroke="${INK}" stroke-width="2"/>
<path d="M50 140 C52 86 96 64 132 66 C178 70 202 102 199 142 C196 184 166 210 122 209 C80 208 50 186 50 140Z" fill="${BLUE}" stroke="${INK}" stroke-width="1.5"/>
<rect x="236" y="52" width="58" height="178" fill="${BLUE}" stroke="none"/>
<line x1="236" y1="52" x2="236" y2="230" stroke="${INK}" stroke-width="2"/><line x1="294" y1="52" x2="294" y2="230" stroke="${INK}" stroke-width="2"/>
<path d="M236 150 Q254 128 264 112" fill="none" stroke="${INK}" stroke-width="3"/><path d="M294 150 Q276 128 266 112" fill="none" stroke="${INK}" stroke-width="3"/>
${arrow('M265 214 L265 172', '#fff', 3)}${arrow('M265 100 L265 64', '#fff', 3)}
${label(205, 110, 222, 30, 'Thin wall', 'end')}
${label(115, 150, 30, 255, 'Wide space (lumen)')}
${label(292, 128, 300, 128, 'Valve:|blood flows|one way')}
${title('Vein, cut across · and opened along its length')}`);

// 2. Blood in a capillary, and lymph: fluid that has leaked out between the cells.
const rbc = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="${RED}" stroke="#8f231c" stroke-width="1.2"/><ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#b8322a"/>`;
save('blood', `
<rect x="20" y="92" width="360" height="104" fill="#fbe3dd"/>
<line x1="20" y1="92" x2="380" y2="92" stroke="${INK}" stroke-width="2"/><line x1="20" y1="196" x2="380" y2="196" stroke="${INK}" stroke-width="2"/>
${[[60, 122], [118, 160], [170, 118], [236, 168], [300, 124], [350, 166], [60, 172]].map(([x, y]) => rbc(x, y)).join('')}
<circle cx="250" cy="122" r="17" fill="#e6ddf0" stroke="#6b4e94" stroke-width="1.5"/><path d="M242 118 q6 -8 12 0 q6 8 -2 12" fill="none" stroke="#6b4e94" stroke-width="3"/>
${[[120, 116], [190, 170], [320, 180], [85, 145]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#8a5a9e"/>`).join('')}
${label(60, 122, 30, 50, 'Red blood cells')}
${label(250, 110, 230, 50, 'White blood cell')}
${label(190, 170, 150, 250, 'Platelet')}
${label(330, 145, 392, 250, 'Plasma (fluid)', 'end')}
${title('Blood: red, flows inside blood vessels')}`);
const cell = (x, y) => `<path d="M${x - 30} ${y - 6} L${x - 12} ${y - 26} L${x + 20} ${y - 22} L${x + 32} ${y + 2} L${x + 16} ${y + 24} L${x - 18} ${y + 22}Z" fill="${PALE}" stroke="${INK}" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="7" fill="#d9b59a" stroke="${INK}"/>`;
save('lymph', `
<rect x="20" y="20" width="360" height="40" fill="#fbe3dd"/><line x1="20" y1="20" x2="380" y2="20" stroke="${INK}" stroke-width="2"/><line x1="20" y1="60" x2="380" y2="60" stroke="${INK}" stroke-width="2"/>
${rbc(70, 40)}${rbc(250, 40)}
${cell(70, 132)}${cell(150, 112)}${cell(118, 196)}${cell(210, 170)}${cell(288, 120)}
${arrow('M120 62 L132 84', '#6aa6d8', 2.5)}${arrow('M200 62 L212 92', '#6aa6d8', 2.5)}${arrow('M300 62 L310 82', '#6aa6d8', 2.5)}
<path d="M300 226 C318 200 340 190 380 188 L380 238 C346 240 330 250 316 268" fill="#eef6fc" stroke="${INK}" stroke-width="2"/>
${arrow('M250 210 L300 232', '#6aa6d8', 2.5)}
<text x="160" y="46">Capillary</text>
${label(176, 140, 150, 250, 'Lymph: colourless fluid|between the cells', 'middle')}
${label(60, 120, 16, 90, 'Body cells')}
${label(352, 222, 394, 286, 'Lymph vessel', 'end')}
${title('Lymph: leaks out of capillaries into the tissues')}`);

// 3. Blood pressure, as the mercury column shows it.
const column = (level, heart) => {
  const y = (mm) => 248 - mm * 1.3;
  const ticks = [0, 40, 80, 120, 160].map((m) => `<line x1="216" y1="${y(m)}" x2="228" y2="${y(m)}" stroke="${INK}"/><text x="234" y="${y(m) + 5}" font-size="16">${m}</text>`).join('');
  return `<rect x="196" y="${y(170)}" width="20" height="${170 * 1.3}" rx="10" fill="#fff" stroke="${INK}" stroke-width="2"/>
<rect x="200" y="${y(level)}" width="12" height="${level * 1.3}" fill="#8b8f96"/>${ticks}
<line x1="160" y1="${y(level)}" x2="200" y2="${y(level)}" stroke="${RED}" stroke-width="2" stroke-dasharray="4 3"/>
<text x="290" y="${y(level) + 6}" font-size="22" font-weight="bold" fill="${RED}">${level}</text><text x="290" y="${y(level) + 26}" font-size="16">mm of Hg</text>${heart}`;
};
const ventricle = (squeeze) => `<path d="M60 ${squeeze ? 120 : 108} C40 ${squeeze ? 120 : 108} 40 150 ${squeeze ? 70 : 62} 196 L100 226 L${squeeze ? 130 : 138} 196 C160 150 160 ${squeeze ? 120 : 108} 140 ${squeeze ? 120 : 108}Z" fill="${MUSCLE}" stroke="${INK}" stroke-width="2"/>
<path d="M76 ${squeeze ? 134 : 124} C68 150 80 180 100 ${squeeze ? 200 : 208} C120 180 132 150 124 ${squeeze ? 134 : 124}Z" fill="${RED}"/>`;
save('systolic', `${ventricle(true)}${arrow('M28 160 L48 160', INK, 2.5)}${arrow('M172 160 L152 160', INK, 2.5)}
<text x="100" y="80" text-anchor="middle" font-size="18">Ventricle contracts</text>${column(120, '')}${title('Systolic pressure: during ventricular systole')}`);
save('diastolic', `${ventricle(false)}${arrow('M48 160 L26 160', INK, 2.5)}${arrow('M152 160 L174 160', INK, 2.5)}
<text x="100" y="80" text-anchor="middle" font-size="18">Ventricle relaxes</text>${column(80, '')}${title('Diastolic pressure: during ventricular diastole')}`);

// 4. The heart cut open: four chambers. One drawing, with either the atria or the ventricles picked out.
const heart = (pick) => {
  const hi = (part) => (part === pick ? 1 : 0.28);
  return `
<path d="M86 70 C70 70 58 84 58 104 L58 128 C58 190 120 238 196 262 C272 238 334 190 334 128 L334 104 C334 84 322 70 306 70 Z" fill="#f2e6dc" stroke="${INK}" stroke-width="2"/>
<g opacity="${hi('atria')}">
<path d="M72 80 L186 80 L186 136 L72 136 C68 110 68 92 72 80Z" fill="#cfe0f5" stroke="${INK}" stroke-width="${pick === 'atria' ? 2.5 : 1.5}"/>
<path d="M206 80 L320 80 C324 92 324 110 320 136 L206 136Z" fill="#f8d0c0" stroke="${INK}" stroke-width="${pick === 'atria' ? 2.5 : 1.5}"/>
</g>
<g opacity="${hi('ventricles')}">
<path d="M70 150 L184 150 L184 236 C140 220 96 196 76 166Z" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.5"/>
<path d="M92 162 L170 162 L170 214 C138 202 112 186 98 170Z" fill="#cfe0f5" stroke="${INK}" stroke-width="1.2"/>
<path d="M208 150 L322 150 L316 166 C296 196 252 222 208 238Z" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.5"/>
<path d="M222 162 L300 162 C290 184 262 204 222 216Z" fill="#f8d0c0" stroke="${INK}" stroke-width="1.2"/>
</g>
<line x1="196" y1="72" x2="196" y2="258" stroke="${INK}" stroke-width="3"/>
<path d="M120 136 l10 14 M150 136 l-10 14 M250 136 l10 14 M280 136 l-10 14" stroke="${INK}" stroke-width="2.5"/>
${pick === 'atria'
    ? `${label(110, 100, 24, 30, 'Right atrium')}${label(280, 100, 376, 30, 'Left atrium', 'end')}${label(72, 112, 20, 168, 'Thin|wall', 'start')}`
    : `${label(120, 190, 18, 252, 'Right ventricle')}${label(270, 190, 384, 252, 'Left ventricle', 'end')}${label(316, 160, 384, 120, 'Thick|muscular|wall', 'end')}`}
${label(138, 143, 196, 26, 'Valves', 'middle')}${title(pick === 'atria' ? 'Atria: the two upper chambers' : 'Ventricles: the two lower chambers')}`;
};
save('atria', heart('atria'));
save('ventricles', heart('ventricles'));

// 5. Single circulation (fish) and double circulation (humans).
const capillaries = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="#f7efe8" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 14} ${y + 17} ${Array.from({ length: Math.floor((w - 28) / 14) }, (_, i) => `q7 ${i % 2 ? 12 : -12} 14 0`).join(' ')}" fill="none" stroke="#a24" stroke-width="1.5"/>`;
save('single', `
${capillaries(130, 30, 140)}<text x="200" y="22" text-anchor="middle" font-weight="bold">Gills</text>
${capillaries(130, 214, 140)}<text x="200" y="268" text-anchor="middle" font-weight="bold">Body</text>
<rect x="40" y="112" width="70" height="38" fill="#cfe0f5" stroke="${INK}" stroke-width="2"/><rect x="40" y="150" width="70" height="38" fill="#cfe0f5" stroke="${INK}" stroke-width="2"/>
<text x="75" y="136" text-anchor="middle" font-size="16">Ventricle</text><text x="75" y="174" text-anchor="middle" font-size="16">Atrium</text>
${arrow('M75 112 L75 47 L126 47', BLUE)}${arrow('M274 47 L340 47 L340 231 L274 231', RED)}${arrow('M126 231 L75 231 L75 192', BLUE)}
${label(110, 150, 140, 150, 'Heart:|two chambers')}
${label(340, 140, 330, 140, 'Oxygen-rich|blood', 'end')}
${title('Blood goes through the heart once in each round')}`);
save('double', `
${capillaries(140, 26, 120)}<text x="200" y="18" text-anchor="middle" font-weight="bold">Lungs</text>
${capillaries(140, 222, 120)}<text x="200" y="274" text-anchor="middle" font-weight="bold">Body</text>
<rect x="150" y="112" width="48" height="34" fill="#cfe0f5" stroke="${INK}" stroke-width="2"/><rect x="202" y="112" width="48" height="34" fill="#f8d0c0" stroke="${INK}" stroke-width="2"/>
<rect x="150" y="146" width="48" height="38" fill="#cfe0f5" stroke="${INK}" stroke-width="2"/><rect x="202" y="146" width="48" height="38" fill="#f8d0c0" stroke="${INK}" stroke-width="2"/>
<text x="174" y="134" text-anchor="middle" font-size="16">RA</text><text x="226" y="134" text-anchor="middle" font-size="16">LA</text><text x="174" y="170" text-anchor="middle" font-size="16">RV</text><text x="226" y="170" text-anchor="middle" font-size="16">LV</text>
${arrow('M160 184 L160 196 L100 196 L100 43 L136 43', BLUE)}${arrow('M264 43 L300 43 L300 100 L226 100 L226 108', RED)}
${arrow('M240 184 L240 196 L340 196 L340 239 L264 239', RED)}${arrow('M136 239 L60 239 L60 100 L174 100 L174 108', BLUE)}
<text x="18" y="130" font-size="16">Right side:</text><text x="18" y="148" font-size="16">to lungs</text>
<text x="310" y="130" font-size="16">Left side:</text><text x="310" y="148" font-size="16">to body</text>
${title('Blood goes through the heart twice in each round')}`);
console.log('drew 10 diagrams in', out);
