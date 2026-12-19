// Draws the Flower lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after the NCERT figures (Class 10 Fig. 7.7 L.S. of a flower,
// Fig. 7.8 germination of pollen on stigma; Class 9 Fig. 11.10, 11.11, 11.13), not copies of them.
// Run from atelier/: node tools/diagrams/flower.mjs  → lessons/flower/public/img/diff/*.svg
import { saver, label, text, arrow, INK, LEAF } from './kit.mjs';

const save = saver('flower');
const PETAL = '#f7c6d6', OVARY = '#f6e0b8', POLLEN = '#e0a400', STALK = '#9fcf86';

/** A flower cut lengthwise (L.S.), centred on x=200 with its base at y=250. */
const flower = ({ pistil = true, centreStamens = false } = {}) => `
<rect x="194" y="250" width="12" height="50" fill="${STALK}" stroke="${INK}" stroke-width="1.5"/>
<path d="M182 236 Q104 214 112 106 Q150 150 192 228Z" fill="${PETAL}" stroke="${INK}" stroke-width="1.6"/>
<path d="M218 236 Q296 214 288 106 Q250 150 208 228Z" fill="${PETAL}" stroke="${INK}" stroke-width="1.6"/>
<path d="M178 246 Q138 238 124 208 Q160 214 186 238Z" fill="${LEAF}" stroke="${INK}" stroke-width="1.5"/>
<path d="M222 246 Q262 238 276 208 Q240 214 214 238Z" fill="${LEAF}" stroke="${INK}" stroke-width="1.5"/>
<ellipse cx="200" cy="246" rx="30" ry="11" fill="${STALK}" stroke="${INK}" stroke-width="1.5"/>
${pistil ? `<ellipse cx="200" cy="208" rx="22" ry="30" fill="${OVARY}" stroke="${INK}" stroke-width="1.6"/>
${[194, 208, 222].map((y) => `<ellipse cx="203" cy="${y}" rx="5" ry="4" fill="#fff" stroke="${INK}"/><line x1="200" y1="${y}" x2="194" y2="${y}" stroke="${INK}"/>`).join('')}
<path d="M196 180 L196 106 L204 106 L204 180" fill="${OVARY}" stroke="${INK}" stroke-width="1.5"/>
<ellipse cx="200" cy="101" rx="16" ry="7" fill="#e9a3bd" stroke="${INK}" stroke-width="1.6"/>` : ''}
<path d="M188 238 Q160 200 160 138 M212 238 Q240 200 240 138${centreStamens ? ' M194 238 Q186 190 186 132 M206 238 Q214 190 214 132' : ''}" fill="none" stroke="${INK}" stroke-width="2"/>
${[160, 240, ...(centreStamens ? [186, 214] : [])].map((x) => `<ellipse cx="${x}" cy="${x === 186 || x === 214 ? 118 : 124}" rx="8" ry="15" fill="#f3d36b" stroke="${INK}" stroke-width="1.5"/>`).join('')}`;

// 1. Pollination (pollen from anther to stigma) and fertilisation (germ-cells fuse inside the ovule).
const dots = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${POLLEN}" stroke="#a87b00"/>`).join('');
save('pollination', `
<path d="M104 290 L104 140 M116 290 L116 140" stroke="${INK}" stroke-width="1.6"/><rect x="104" y="140" width="12" height="150" fill="#fff8e0"/>
<path d="M104 290 L104 140 M116 290 L116 140" stroke="${INK}" stroke-width="1.6"/>
<path d="M90 70 C80 100 92 140 110 142 C128 140 140 100 130 70 C122 50 98 50 90 70Z" fill="#f3d36b" stroke="${INK}" stroke-width="2"/>
<path d="M110 60 L110 140" stroke="${INK}" stroke-width="1.2"/>
<path d="M282 290 L282 132 M298 290 L298 132" stroke="${INK}" stroke-width="1.6"/>
<path d="M262 132 Q290 112 318 132 Q290 144 262 132Z" fill="#e9a3bd" stroke="${INK}" stroke-width="2"/>
${arrow('M138 80 Q210 30 272 118', INK, 2.5)}
${dots([[150, 70], [172, 56], [196, 50], [222, 58], [246, 78], [282, 126], [292, 124]])}
${label(90, 100, 60, 40, 'Anther')}
${label(196, 50, 200, 22, 'Pollen grains', 'middle')}
${label(316, 132, 330, 180, 'Stigma')}
${text(200, 236, 'By wind, water', { size: 17, anchor: 'middle' })}${text(200, 256, 'or animals', { size: 17, anchor: 'middle' })}`);
save('fertilisation', `
<path d="M170 34 Q200 14 230 34 Q200 50 170 34Z" fill="#e9a3bd" stroke="${INK}" stroke-width="2"/>
<path d="M192 42 L192 150 M208 42 L208 150" stroke="${INK}" stroke-width="1.8"/>
<ellipse cx="200" cy="222" rx="72" ry="72" fill="${OVARY}" stroke="${INK}" stroke-width="2"/>
<rect x="193" y="40" width="14" height="116" fill="${OVARY}"/>
<path d="M192 42 L192 152 M208 42 L208 152" stroke="${INK}" stroke-width="1.8"/>
<ellipse cx="200" cy="232" rx="32" ry="44" fill="#fff" stroke="${INK}" stroke-width="1.8"/>
<circle cx="200" cy="258" r="10" fill="#f2b6c9" stroke="${INK}" stroke-width="1.5"/><circle cx="200" cy="258" r="3.5" fill="${INK}"/>
<circle cx="214" cy="22" r="9" fill="${POLLEN}" stroke="#a87b00" stroke-width="1.5"/>
<path d="M212 30 C206 60 198 100 200 140 C202 170 198 190 200 246" fill="none" stroke="#a87b00" stroke-width="3"/>
<circle cx="200" cy="236" r="4.5" fill="#3f73c8" stroke="${INK}"/>
${label(220, 20, 270, 24, 'Pollen grain')}
${label(174, 34, 110, 40, 'Stigma', 'end')}
${label(201, 120, 300, 100, 'Pollen tube')}
${label(203, 236, 300, 168, 'Male|germ-cell')}
${label(209, 260, 290, 266, 'Female|germ-cell')}
${label(140, 186, 110, 160, 'Ovary', 'end')}
${label(170, 230, 110, 260, 'Ovule', 'end')}`);

// 2. Self-pollination (same flower) and cross-pollination (a flower of another plant), after Class 9 Fig. 11.13.
save('self', `<g transform="translate(-20 0)">${flower()}</g>
${arrow('M136 110 Q146 76 168 92', INK, 2.5)}${dots([[144, 88], [156, 80]])}
${label(134, 124, 70, 60, 'Anther', 'end')}
${label(194, 100, 250, 40, 'Stigma of the|same flower')}
${text(204, 292, 'One flower, one plant', { size: 17 })}`);
const small = (x) => `<g transform="translate(${x} 30) scale(0.7) translate(-200 0)">${flower()}</g>`;
save('cross', `<rect x="0" y="236" width="400" height="64" fill="#f3e6d3"/>
${small(100)}${small(300)}
${arrow('M130 104 Q210 10 294 90', INK, 2.5)}${dots([[150, 80], [180, 62], [214, 56], [250, 64]])}
${text(100, 262, 'Plant A', { size: 18, anchor: 'middle', bold: true })}${text(300, 262, 'Plant B', { size: 18, anchor: 'middle', bold: true })}
${text(200, 288, 'carried by wind, water or insects', { size: 16, anchor: 'middle' })}
${label(72, 112, 40, 60, 'Anther')}
${label(310, 101, 330, 150, 'Stigma')}`);

// 3. Unisexual (male papaya-type) and bisexual flower, cut lengthwise.
save('unisexual', `${flower({ pistil: false, centreStamens: true })}
${label(154, 120, 95, 70, 'Anther', 'end')}
${label(125, 170, 95, 140, 'Petal', 'end')}
${label(166, 196, 95, 200, 'Filament', 'end')}
${label(140, 222, 95, 258, 'Sepal', 'end')}
${label(246, 124, 305, 80, 'Stamens|only')}
${label(200, 180, 305, 170, 'No pistil')}`);
save('bisexual', `${flower()}
${label(154, 120, 95, 70, 'Anther', 'end')}
${label(125, 170, 95, 140, 'Petal', 'end')}
${label(166, 196, 95, 200, 'Filament', 'end')}
${label(140, 222, 95, 258, 'Sepal', 'end')}
${label(214, 100, 305, 60, 'Stigma')}
${label(204, 140, 305, 118, 'Style')}
${label(222, 214, 305, 176, 'Ovary')}
${label(207, 208, 305, 236, 'Ovule')}`);

// 4. Stamen (male part) and pistil (female part), drawn large.
save('stamen', `
<path d="M192 300 L192 150 M208 300 L208 150" stroke="${INK}" stroke-width="1.8"/><rect x="192" y="150" width="16" height="150" fill="#fff8e0"/><path d="M192 300 L192 150 M208 300 L208 150" stroke="${INK}" stroke-width="1.8"/>
<path d="M178 60 C166 100 180 150 200 152 C220 150 234 100 222 60 C214 36 186 36 178 60Z" fill="#f3d36b" stroke="${INK}" stroke-width="2"/>
<path d="M200 48 L200 152" stroke="${INK}" stroke-width="1.2"/>
${dots([[236, 70], [250, 84], [244, 104], [262, 100]])}
${label(182, 100, 120, 70, 'Anther', 'end')}
${label(250, 84, 280, 60, 'Pollen|grains')}
${label(208, 230, 260, 230, 'Filament (stalk)')}`);
save('pistil', `
<path d="M168 40 Q200 18 232 40 Q200 56 168 40Z" fill="#e9a3bd" stroke="${INK}" stroke-width="2"/>
<ellipse cx="200" cy="222" rx="62" ry="66" fill="${OVARY}" stroke="${INK}" stroke-width="2"/>
<rect x="192" y="44" width="16" height="116" fill="${OVARY}"/><path d="M192 46 L192 160 M208 46 L208 160" stroke="${INK}" stroke-width="1.8"/>
${[196, 230, 262].map((y) => `<ellipse cx="212" cy="${y}" rx="14" ry="11" fill="#fff" stroke="${INK}" stroke-width="1.5"/><circle cx="214" cy="${y}" r="3" fill="#f2b6c9"/><line x1="198" y1="${y}" x2="186" y2="${y}" stroke="${INK}" stroke-width="1.5"/>`).join('')}
${label(230, 40, 270, 30, 'Stigma|(sticky)')}
${label(208, 110, 270, 100, 'Style')}
${label(150, 222, 110, 222, 'Ovary', 'end')}
${label(226, 230, 290, 240, 'Ovules')}`);
console.log('drew flower diagrams');
