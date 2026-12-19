// Draws the Skeleton lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT Class 9 figures (Figs. 3.12, 3.15, 3.16).
// Run: node tools/diagrams/skeleton.mjs  → lessons/skeleton/public/img/diff/*.svg
import { saver, label, text, arrow, INK, MUSCLE, BONE } from './kit.mjs';

const save = saver('skeleton');
const CART = '#b9d3e6', MEAT = '#d9776a', BAND = '#f7f3e8';

/** A centred label above or below its leader line (the line never runs through the words). */
const mlabel = (x1, y1, x2, y2, t) => {
  const lines = t.split('|'), below = y2 > y1;
  const y0 = below ? y2 + 19 : y2 - 6 - (lines.length - 1) * 21;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="2.2"/>` +
    `<text x="${x2}" y="${y0}" text-anchor="middle">${lines.map((l, i) => `<tspan x="${x2}" dy="${i ? 21 : 0}">${l}</tspan>`).join('')}</text>`;
};

// 1. A piece of the backbone from the side: bony vertebrae with cartilage discs between them. One picked out.
const spine = (pick) => {
  const b = pick === 'bone';
  const vert = [20, 84, 148, 212].map((y) => `<path d="M60 ${y} L160 ${y} L168 ${y + 8} L230 ${y + 14} L236 ${y + 26} L168 ${y + 34} L160 ${y + 44} L60 ${y + 44} Q52 ${y + 22} 60 ${y}Z" fill="${BONE}" stroke="${INK}" stroke-width="${b ? 2.5 : 1.5}"/>`).join('');
  const discs = [64, 128, 192].map((y) => `<path d="M58 ${y + 1} L160 ${y + 1} Q166 ${y + 10} 160 ${y + 19} L58 ${y + 19} Q52 ${y + 10} 58 ${y + 1}Z" fill="${CART}" stroke="${INK}" stroke-width="${b ? 1.5 : 2.5}"/>`).join('');
  return `<g opacity="${b ? 1 : 0.35}">${vert}</g><g opacity="${b ? 0.35 : 1}">${discs}</g>`;
};
save('bone', `${spine('bone')}
${label(200, 112, 250, 90, 'Vertebra:|bone, hard|and rigid')}
${label(200, 236, 250, 214, 'Hard matrix:|calcium and|phosphorus')}`);
save('cartilage', `${spine('cartilage')}
${label(150, 138, 250, 150, 'Disc:|cartilage,|soft and|flexible')}
${mlabel(110, 196, 110, 264, 'Cushions the bones')}`);

// 2. The knee from the front (after Fig. 3.12c): muscle joined to bone by a tendon; bone joined to bone by ligaments.
const knee = (pick) => {
  const t = pick === 'tendon';
  return `
<path d="M166 0 L214 0 L216 104 C240 110 262 122 262 140 C262 152 250 156 236 152 L144 152 C130 156 118 152 118 140 C118 122 140 110 164 104Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M124 162 L256 162 C262 172 256 184 240 188 L218 194 L216 300 L164 300 L162 194 L140 188 C124 184 118 172 124 162Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<rect x="128" y="150" width="124" height="10" rx="5" fill="${CART}" stroke="${INK}" stroke-width="1"/>
<g opacity="${t ? 1 : 0.35}">
<path d="M150 0 L230 0 C236 40 222 70 200 88 L180 88 C158 70 144 40 150 0Z" fill="${MEAT}" stroke="${INK}" stroke-width="1.5"/>
<path d="M180 86 L200 86 L198 116 L182 116Z" fill="${BAND}" stroke="${INK}" stroke-width="${t ? 2.2 : 1.2}"/>
</g>
<ellipse cx="190" cy="132" rx="20" ry="22" fill="${BONE}" stroke="${INK}" stroke-width="1.8"/>
<g opacity="${t ? 0.35 : 1}">
<path d="M118 118 L132 118 L136 196 L122 196Z" fill="${BAND}" stroke="${INK}" stroke-width="${t ? 1.2 : 2.2}"/>
<path d="M262 118 L248 118 L244 196 L258 196Z" fill="${BAND}" stroke="${INK}" stroke-width="${t ? 1.2 : 2.2}"/>
</g>`;
};
save('tendon', `${knee('tendon')}
${label(196, 104, 266, 64, 'Tendon:|joins muscle|to bone')}
${label(170, 40, 110, 30, 'Muscle', 'end')}
${label(170, 260, 110, 250, 'Shin bone', 'end')}
${label(206, 132, 280, 180, 'Kneecap')}`);
save('ligament', `${knee('ligament')}
${label(126, 160, 110, 230, 'Ligament:|joins bone|to bone', 'end')}
${label(254, 160, 270, 230, 'Ligament')}
${label(208, 98, 270, 40, 'Thigh bone')}`);

// 3. A ball-and-socket joint (shoulder) and a hinge joint (elbow), drawn as the book's simple models.
save('ball-socket', `
<path d="M150 70 C96 74 86 206 150 214 L150 190 C116 184 116 102 150 96Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M20 30 L150 70 L150 96 C120 104 118 120 118 142 L20 190Z" fill="${BONE}" stroke="${INK}" stroke-width="2" opacity="0.6"/>
<path d="M180 116 L330 214 L310 244 L164 160Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<circle cx="160" cy="142" r="40" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M300 150 A40 40 0 1 1 366 216" fill="none" stroke="#c0503c" stroke-width="3" marker-end="url(#ar)"/>
${label(160, 142, 200, 40, 'Ball: rounded end|of upper arm bone')}
${mlabel(122, 200, 80, 226, 'Socket: hollow in|shoulder bone')}
${text(394, 290, 'Moves in all directions', { size: 17, anchor: 'end' })}`);
save('hinge', `
<path d="M20 125 L168 125 A32 32 0 0 1 168 175 L20 175Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<circle cx="180" cy="150" r="32" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M205.5 124.5 L214 108 C240 112 252 140 242 160 L350 240 L332 270 L198 200 L192.3 183.8 A36 36 0 0 0 205.5 124.5Z" fill="${BONE}" stroke="${INK}" stroke-width="2"/>
<path d="M381 223 A214 214 0 0 1 344 288" fill="none" stroke="#c0503c" stroke-width="3" marker-end="url(#ar)" marker-start="url(#ar)"/>
${label(80, 150, 60, 80, 'Upper arm bone')}
${label(300, 248, 240, 284, 'Forearm bone', 'end')}
${label(180, 150, 120, 236, 'Rounded end|in a notch', 'end')}
${text(394, 70, 'Bends in one', { size: 17, anchor: 'end' })}${text(394, 90, 'direction only', { size: 17, anchor: 'end' })}`);
console.log('drew skeleton diagrams');
