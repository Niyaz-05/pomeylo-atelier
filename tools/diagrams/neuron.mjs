// Draws the Neuron lesson's "differentiate" diagrams: simple labelled line drawings, the way a student draws them
// in an exam. Our own drawings, made after NCERT Class 10 Fig. 6.1(a) (neuron), Fig. 6.2 (reflex arc) and
// Fig. 6.4 (sensitive plant), not copies of them.
// Run: node tools/diagrams/neuron.mjs  → lessons/neuron/public/img/diff/*.svg
import { saver, label, text, arrow, INK, RED, BLUE, MUSCLE, PALE, NERVE, LEAF, LEAF_PALE } from './kit.mjs';

const save = saver('neuron');
const GREY = '#f1d3dc', SKIN = '#f6e1cf';

/** The reflex arc. pick: 'sensory' | 'motor' | undefined (whole arc). */
const arc = (pick) => {
  const o = (p) => (!pick || pick === p ? 1 : 0.22);
  return `
<circle cx="300" cy="96" r="54" fill="#fbf6ee" stroke="${INK}" stroke-width="2"/>
<path d="M270 70 C282 66 292 84 300 84 C308 84 318 66 330 70 C334 84 318 92 318 98 C318 106 334 114 330 124 C318 128 308 110 300 110 C292 110 282 128 270 124 C266 114 282 106 282 98 C282 92 266 84 270 70Z" fill="${GREY}" stroke="${INK}" stroke-width="1.3"/>
<path d="M20 250 C20 232 40 226 70 226 L230 216 L236 262 L70 268 C40 270 20 266 20 250Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.8"/>
<ellipse cx="190" cy="236" rx="36" ry="13" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.5" opacity="${o('motor')}"/>
<path d="M32 290 C24 280 30 272 34 264 C38 274 46 280 40 290Z" fill="#f2a33a" stroke="#b5651d" stroke-width="1.2"/>
<g opacity="${o('sensory')}">
${arrow('M36 238 C36 160 120 52 222 50 C240 50 256 60 278 78', RED, 3)}
<circle cx="214" cy="51" r="6" fill="${RED}" stroke="${INK}"/><circle cx="36" cy="242" r="4" fill="${RED}" stroke="${INK}"/>
</g>
<line x1="286" y1="86" x2="292" y2="110" stroke="#7a5a9a" stroke-width="3" opacity="${pick ? 0.3 : 1}"/>
<g opacity="${o('motor')}">${arrow('M290 116 C262 150 226 170 196 224', BLUE, 3)}</g>
${arrow('M300 40 L300 12', INK, 2)}`;
};

const CORD = `<line x1="326" y1="144" x2="334" y2="160" stroke="${INK}" stroke-width="1.2"/><circle cx="326" cy="144" r="2.2"/>${text(338, 180, 'Spinal cord', { anchor: 'middle' })}`;

// 1. Reflex action and voluntary action (walking).
save('reflex', `${arc()}
${label(36, 242, 70, 196, 'Receptor (skin)')}
${CORD}
${label(210, 236, 248, 286, 'Muscle', 'start')}
${text(310, 22, 'To brain', { size: 16 })}`);
const leg = `<path d="M210 120 C228 118 246 124 252 140 L262 196 L250 286 L226 286 L234 200 L214 150Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>
<path d="M224 140 C236 140 246 150 248 170 C246 184 238 190 232 188 C226 176 222 160 224 140Z" fill="${MUSCLE}" stroke="${INK}" stroke-width="1.4"/>`;
const smallBrain = `<path d="M40 70 C30 40 60 18 100 18 C140 18 166 36 164 62 C162 80 150 88 130 88 L110 88 C90 92 60 92 40 70Z" fill="#f6cfc0" stroke="${INK}" stroke-width="2"/>
<path d="M60 52 q10 -10 20 0 t20 0 M104 40 q10 -8 20 2 t18 0 M70 74 q10 -8 20 0" fill="none" stroke="#b9786a" stroke-width="1.5"/>
<rect x="104" y="86" width="12" height="150" rx="5" fill="${NERVE}" stroke="${INK}" stroke-width="1.6"/>`;
save('voluntary', `${smallBrain}${leg}
${arrow('M116 200 C160 196 200 176 230 168', BLUE, 3)}
${label(130, 40, 180, 36, 'Brain thinks,|decides to walk')}
${label(110, 150, 60, 170, 'Spinal|cord', 'end')}
${label(240, 162, 280, 120, 'Leg muscle')}
${text(268, 250, 'Leg', { size: 18 })}${text(268, 270, 'moves', { size: 18 })}`);

// 2. Sensory neuron and motor neuron: the two halves of the reflex arc.
save('sensory', `${arc('sensory')}
${label(36, 242, 70, 196, 'Receptor (skin)')}
${label(57, 163, 100, 150, 'Sensory|neuron')}
${label(214, 51, 210, 18, 'Cell body', 'end')}
${CORD}
${text(310, 22, 'To brain', { size: 16 })}`);
save('motor', `${arc('motor')}
${label(246, 166, 212, 140, 'Motor|neuron', 'end')}
${label(210, 236, 248, 270, 'Effector:|muscle', 'start')}
${CORD}
${text(16, 30, 'From spinal cord', { size: 18 })}${text(16, 52, 'to muscle', { size: 18 })}`);

// 3. Dendrite and axon of one neuron.
const neuron = (pick) => {
  const d = pick === 'dendrite' ? 1 : 0.3, a = pick === 'axon' ? 1 : 0.3;
  const den = [[-150, 58], [-120, 46], [-200, 52], [-240, 56], [150, 54], [120, 48], [200, 50], [100, 52], [60, 50]].map(([deg, len], i) => {
    const r = (deg * Math.PI) / 180, x1 = 92 + Math.cos(r) * 24, y1 = 150 + Math.sin(r) * 24, x2 = 92 + Math.cos(r) * len, y2 = 150 + Math.sin(r) * len;
    const r2 = r + 0.45, r3 = r - 0.45;
    return `<path d="M${x1} ${y1} L${x2} ${y2} M${x2} ${y2} l${Math.cos(r2) * 18} ${Math.sin(r2) * 18} M${x2} ${y2} l${Math.cos(r3) * 18} ${Math.sin(r3) * 18}" stroke-width="${i % 2 ? 3 : 3.5}"/>`;
  }).join('');
  return `<g opacity="${d}" fill="none" stroke="#c9852c" stroke-linecap="round">${den}</g>
<g opacity="${a}"><path d="M114 146 L330 146 L330 154 L114 154Z" fill="${NERVE}" stroke="${INK}" stroke-width="1.5"/>
<g fill="none" stroke="#c9852c" stroke-width="3" stroke-linecap="round"><path d="M330 150 L366 118 M330 150 L372 142 M330 150 L370 166 M330 150 L362 190"/></g>
${[[366, 118], [372, 142], [370, 166], [362, 190]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#c9852c"/>`).join('')}</g>
<path d="M70 136 C80 120 104 120 114 136 C124 150 116 170 100 174 C82 178 64 164 70 136Z" fill="${PALE}" stroke="${INK}" stroke-width="2"/>
<circle cx="92" cy="150" r="9" fill="#9b6a4a"/>`;
};
save('dendrite', `${neuron('dendrite')}
${label(46, 120, 20, 50, 'Dendrites')}
${label(100, 168, 120, 230, 'Cell body')}
${arrow('M26 236 L70 196', RED, 3)}${text(16, 270, 'Impulse comes in', { size: 18, color: RED })}`);
save('axon', `${neuron('axon')}
${label(220, 150, 160, 100, 'Axon: long fibre')}
${label(366, 118, 360, 60, 'Nerve endings', 'end')}
${arrow('M200 196 L320 196', RED, 3)}${text(200, 230, 'Impulse goes out', { size: 18, color: RED })}
${text(196, 254, 'to the next cell', { size: 18, color: RED })}`);

// 4. Sensitive plant and our legs.
const twig = (x, folded) => {
  const pairs = [0, 1, 2, 3, 4].map((i) => {
    const y = 70 + i * 34;
    return folded
      ? `<path d="M${x} ${y} l12 -24 l-4 22Z M${x} ${y} l-12 -24 l4 22Z" fill="${LEAF}" stroke="#4d7a3a" stroke-width="1.2"/>`
      : `<ellipse cx="${x + 28}" cy="${y}" rx="26" ry="8" fill="${LEAF}" stroke="#4d7a3a" stroke-width="1.2"/><ellipse cx="${x - 28}" cy="${y}" rx="26" ry="8" fill="${LEAF}" stroke="#4d7a3a" stroke-width="1.2"/>`;
  }).join('');
  return `<line x1="${x}" y1="${folded ? 48 : 52}" x2="${x}" y2="${folded ? 228 : 228}" stroke="#4d7a3a" stroke-width="3"/>${twig.base ?? ''}${pairs}`;
};
save('plant', `<rect x="0" y="228" width="400" height="72" fill="${LEAF_PALE}"/>
${twig(90, false)}${twig(300, true)}
${arrow('M156 140 L236 140', INK, 3)}${text(196, 128, 'Touch', { anchor: 'middle', size: 18 })}
${text(90, 256, 'Leaflets open', { anchor: 'middle', size: 18 })}${text(300, 256, 'Leaflets fold', { anchor: 'middle', size: 18 })}
${text(200, 288, 'Cells change their water content', { anchor: 'middle', size: 17 })}`);
save('leg', `${smallBrain}${leg}
${arrow('M116 200 C160 196 200 176 230 168', BLUE, 3)}
<line x1="166" y1="191" x2="150" y2="226" stroke="${INK}" stroke-width="1.2"/><circle cx="166" cy="191" r="2.2"/>${text(128, 246, 'Nerve:', { size: 18 })}${text(128, 266, 'electrical', { size: 18 })}${text(128, 286, 'impulse', { size: 18 })}
${label(240, 162, 280, 120, 'Muscle cells|shorten')}
${text(268, 250, 'Leg', { size: 18 })}${text(268, 270, 'moves', { size: 18 })}`);
console.log('drew neuron diagrams');
