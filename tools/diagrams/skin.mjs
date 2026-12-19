// Draws the Skin lesson's "differentiate" diagrams: one simple section of skin, the way a student draws it in an
// exam, with a different part picked out each time (and changed for heat and cold). Our own drawing; the NCERT
// books have no figure of human skin, so it follows the usual school diagram and the lesson's 3D block.
// Run: node tools/diagrams/skin.mjs  → lessons/skin/public/img/diff/*.svg
import { INK, RED, BLUE, saver, label } from './kit.mjs';

const save = saver('skin');
const EPI = '#e9b796', DERM = '#fbe6d8', FAT = '#fbf0c4', GLAND = '#b9d3ef', OIL = '#f2d66b', HAIR = '#4a3426';

/** Height of the skin surface at x (a gentle wave). raised: a goosebump at the hair. */
const top = (x, raised) => 70 + Math.sin(x / 22) * 2 - (raised ? 9 * Math.exp(-(((x - 64) / 14) ** 2)) : 0);
const base = (x) => 104 + Math.sin(x / 13) * 6;

/**
 * pick: which part is shown strongly (the rest is faded): epidermis | dermis | sweat | oil | hot | cold.
 * For hot and cold the whole drawing is shown, with the vessels, sweat and hair changed.
 */
const skin = (pick) => {
  const cold = pick === 'cold', hot = pick === 'hot', weather = cold || hot;
  const show = (part) => (weather || part === pick ? 1 : 0.35);
  const xs = Array.from({ length: 24 }, (_, i) => 20 + i * 10);
  const surface = xs.map((x) => `${x} ${top(x, cold).toFixed(1)}`).join(' L');
  const lower = [...xs].reverse().map((x) => `${x} ${base(x).toFixed(1)}`).join(' L');
  // The hair grows from its root (84,212) up through the skin to (66,70); outside, it lies flat or stands up.
  const hairTop = cold ? [70, 14] : hot ? [22, 46] : [57, 22];
  // Sweat gland: a coil at the bottom of the dermis and a tube up to a pore.
  const coil = Array.from({ length: 7 }, (_, i) => `<ellipse cx="${186 + (i % 4) * 9}" cy="${210 + Math.floor(i / 4) * 12}" rx="9" ry="6" fill="${GLAND}" stroke="${INK}" stroke-width="1.2"/>`).join('');
  return `
<rect x="20" y="230" width="230" height="62" fill="${FAT}" stroke="none"/>
${[[40, 252], [72, 262], [104, 250], [138, 264], [172, 252], [206, 264], [238, 252], [56, 282], [120, 284], [190, 284]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="none" stroke="#d8c27a" stroke-width="1.2"/>`).join('')}
<g opacity="${show('dermis')}"><path d="M20 ${base(20)} L${[...xs].map((x) => `${x} ${base(x).toFixed(1)}`).join(' L')} L250 230 L20 230Z" fill="${DERM}" stroke="${INK}" stroke-width="1.2"/></g>
<g opacity="${show('epidermis')}"><path d="M${surface} L${lower}Z" fill="${EPI}" stroke="${INK}" stroke-width="1.6"/>
${xs.slice(0, -1).map((x) => `<line x1="${x + 2}" y1="${(top(x, cold) + 5).toFixed(1)}" x2="${x + 8}" y2="${(top(x + 6, cold) + 5).toFixed(1)}" stroke="#a7684a" stroke-width="1"/>`).join('')}</g>
<g opacity="${show(weather ? 'x' : 'dermis')}">
<path d="M20 ${hot ? 122 : 124} ${xs.map((x) => `L${x} ${(124 + Math.sin(x / 13) * 6).toFixed(1)}`).join(' ')}" fill="none" stroke="${RED}" stroke-width="${hot ? 6 : cold ? 1.5 : 3}"/>
<path d="M20 136 ${xs.map((x) => `L${x} ${(136 + Math.sin(x / 13) * 6).toFixed(1)}`).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="${hot ? 6 : cold ? 1.5 : 3}"/>
</g>
<g opacity="${show('oil')}">
<line x1="85" y1="212" x2="67" y2="${top(67, cold) + 3}" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><line x1="85" y1="212" x2="67" y2="${top(67, cold) + 3}" stroke="#f0dccb" stroke-width="17" stroke-linecap="round"/>
<path d="M92 132 C112 118 128 130 122 146 C132 156 120 172 104 166 C96 162 92 154 90 148Z" fill="${OIL}" stroke="${INK}" stroke-width="1.4"/>
<polyline points="85,210 66,${top(66, cold).toFixed(1)} ${hairTop.join(',')}" fill="none" stroke="${HAIR}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
</g>
<g opacity="${show('sweat')}">
${coil}
<path d="M200 204 C206 180 194 160 204 140 C214 120 196 100 200 ${top(200, cold).toFixed(1)}" fill="none" stroke="${INK}" stroke-width="5"/>
<path d="M200 204 C206 180 194 160 204 140 C214 120 196 100 200 ${top(200, cold).toFixed(1)}" fill="none" stroke="${GLAND}" stroke-width="2.6"/>
${hot ? [[200, 56], [170, 60], [228, 58], [140, 62]].map(([x, y]) => `<path d="M${x} ${y - 10} C${x + 6} ${y - 2} ${x + 6} ${y + 4} ${x} ${y + 4} C${x - 6} ${y + 4} ${x - 6} ${y - 2} ${x} ${y - 10}Z" fill="#9cc7ef" stroke="${BLUE}" stroke-width="1.2"/>`).join('') : ''}
</g>`;
};

save('epidermis', `${skin('epidermis')}
${label(240, 84, 262, 60, 'Epidermis:|outer layer')}
${label(150, 74, 262, 120, 'Flat cells on|top, tightly|packed')}`);
save('dermis', `${skin('dermis')}
${label(236, 180, 262, 170, 'Dermis:|inner, thicker|layer')}
${label(150, 126, 262, 96, 'Blood vessels')}
${label(150, 200, 262, 236, 'Nerves, glands|and hair roots')}`);
save('sweat', `${skin('sweat')}
${label(204, 216, 262, 216, 'Sweat gland:|a coiled tube')}
${label(200, 71, 262, 40, 'Pore')}
${label(206, 150, 262, 128, 'Tube carries|sweat up')}`);
save('oil', `${skin('oil')}
${label(118, 146, 262, 140, 'Oil gland')}
${label(88, 196, 262, 200, 'Hair root')}
${label(60, 40, 100, 26, 'Hair')}`);
save('hot', `${skin('hot')}
${label(230, 52, 262, 40, 'Sweat drops')}
${label(150, 122, 262, 120, 'Wider blood|vessels')}
${label(36, 52, 90, 26, 'Hair lies flat')}`);
save('cold', `${skin('cold')}
${label(200, 72, 262, 36, 'Little sweat')}
${label(150, 124, 262, 120, 'Narrow blood|vessels')}
${label(70, 30, 100, 26, 'Hair stands up:|goosebump')}`);

console.log('drew the skin diagrams');
