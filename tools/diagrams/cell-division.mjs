// Draws the Cell division lesson's "differentiate" diagrams as simple labelled line drawings, the way a student
// draws them in an exam. Our own drawings, made after NCERT Class 9 Fig. 2.12, 2.18, 2.19 and Class 10
// Fig. 7.1(a), 7.2 (not copies of them). Run: node tools/diagrams/cell-division.mjs  → lessons/cell-division/public/img/diff/*.svg
import { INK, saver, label, text, arrow } from './kit.mjs';

const save = saver('cell-division');
const CYTO = '#fbf6e9', NUC = '#ece2f5', RED = '#d8473c', BLUE = '#3f73c8', AMOEBA = '#f3e3c2';

/** A chromosome: a short rod. long = from the long pair, else from the short pair. */
const chromo = (x, y, color, long, rot = 0) => `<line x1="0" y1="${long ? -11 : -6}" x2="0" y2="${long ? 11 : 6}" stroke="${color}" stroke-width="5" stroke-linecap="round" transform="translate(${x} ${y}) rotate(${rot})"/>`;
/** A round cell with the given chromosomes inside: list of [color, long]. */
const cell = (x, y, r, set) => {
  const xs = set.length > 2 ? [-15, -5, 5, 15] : [-6, 6];
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${CYTO}" stroke="${INK}" stroke-width="2"/>` +
    set.map(([c, l], i) => chromo(x + xs[i], y, c, l)).join('');
};
const FULL = [[RED, true], [BLUE, true], [RED, false], [BLUE, false]];
const HALF_A = [[RED, true], [BLUE, false]], HALF_B = [[BLUE, true], [RED, false]];

// 1. Mitosis (two cells, same number) and meiosis (two divisions, four cells, half the number). One scale.
save('mitosis', `
${cell(200, 62, 30, FULL)}
${text(244, 56, 'Parent cell')}${text(244, 77, '4 chromosomes', { size: 16 })}
${arrow('M184 92 L126 160')}${arrow('M216 92 L274 160')}
${text(200, 206, 'Divides once', { anchor: 'middle', size: 16 })}
${cell(110, 200, 30, FULL)}${cell(290, 200, 30, FULL)}
${text(110, 256, '4 chromosomes', { anchor: 'middle', size: 16 })}${text(290, 256, '4 chromosomes', { anchor: 'middle', size: 16 })}
${text(200, 288, 'Two identical daughter cells', { anchor: 'middle' })}`);
save('meiosis', `
${cell(200, 44, 30, FULL)}
${text(244, 38, 'Parent cell')}${text(244, 59, '4 chromosomes', { size: 16 })}
${arrow('M182 70 L136 108')}${arrow('M218 70 L264 108')}
${text(200, 104, '1st division', { anchor: 'middle', size: 16 })}
${cell(120, 136, 26, HALF_A)}${cell(280, 136, 26, HALF_B)}
${arrow('M106 160 L76 200')}${arrow('M134 160 L152 200')}${arrow('M266 160 L248 200')}${arrow('M294 160 L324 200')}
${text(200, 190, '2nd division', { anchor: 'middle', size: 16 })}
${cell(64, 228, 26, HALF_A)}${cell(156, 228, 26, HALF_A)}${cell(244, 228, 26, HALF_B)}${cell(336, 228, 26, HALF_B)}
${text(200, 288, 'Four cells, 2 chromosomes each', { anchor: 'middle' })}`);

// 2. Binary fission in Amoeba (Fig. 7.1 a) and multiple fission in Plasmodium (Fig. 7.2). One layout and scale.
const blob = (x, y, s = 1) => `<path d="M${x - 40 * s} ${y} C${x - 44 * s} ${y - 26 * s} ${x - 18 * s} ${y - 40 * s} ${x} ${y - 34 * s} C${x + 14 * s} ${y - 46 * s} ${x + 42 * s} ${y - 30 * s} ${x + 38 * s} ${y - 6 * s} C${x + 52 * s} ${y + 8 * s} ${x + 34 * s} ${y + 36 * s} ${x + 10 * s} ${y + 32 * s} C${x - 6 * s} ${y + 44 * s} ${x - 36 * s} ${y + 34 * s} ${x - 34 * s} ${y + 16 * s} C${x - 48 * s} ${y + 12 * s} ${x - 46 * s} ${y + 4 * s} ${x - 40 * s} ${y}Z" fill="${AMOEBA}" stroke="${INK}" stroke-width="2"/>`;
const nucleus = (x, y, r = 9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#b49ad0" stroke="${INK}" stroke-width="1.2"/>`;
save('binary', `
${blob(72, 92)}${nucleus(70, 92)}
${arrow('M122 92 L150 92')}
<path d="M164 92 C160 58 196 50 216 62 C232 72 240 76 254 66 C276 50 312 60 310 92 C312 124 276 134 254 118 C240 108 232 112 216 122 C196 134 160 126 164 92Z" fill="${AMOEBA}" stroke="${INK}" stroke-width="2"/>
${nucleus(204, 92)}${nucleus(274, 92)}
${arrow('M238 132 L238 168')}
${blob(170, 222, 0.8)}${nucleus(170, 222, 8)}${blob(306, 222, 0.8)}${nucleus(306, 222, 8)}
${label(70, 92, 40, 24, 'Nucleus')}
${text(72, 160, 'Amoeba', { anchor: 'middle', size: 17 })}
${text(238, 30, 'Nucleus divides', { anchor: 'middle', size: 17 })}
${text(238, 290, 'Two daughter cells', { anchor: 'middle' })}`);
const nuclei = [];
for (const [dy, xs] of [[-34, [-30, 0, 30]], [-12, [-52, -22, 8, 38]], [12, [-38, -8, 22, 52]], [34, [-30, 0, 30]]]) for (const dx of xs) nuclei.push([238 + dx, 92 + dy]);
const small = [[130, 214], [168, 200], [206, 212], [244, 198], [282, 210], [320, 200], [356, 214], [148, 248], [188, 242], [226, 250], [264, 240], [302, 250], [340, 246]];
save('multiple', `
<circle cx="72" cy="92" r="38" fill="#f6d9d9" stroke="${INK}" stroke-width="2"/>${nucleus(72, 92)}
${arrow('M122 92 L150 92')}
<ellipse cx="238" cy="92" rx="76" ry="58" fill="#f6d9d9" stroke="${INK}" stroke-width="2"/>
${nuclei.map(([x, y]) => nucleus(x.toFixed(1), y.toFixed(1), 6)).join('')}
${arrow('M238 156 L238 184')}
${small.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#f6d9d9" stroke="${INK}" stroke-width="1.5"/>${nucleus(x, y, 4)}`).join('')}
${label(72, 92, 40, 24, 'Nucleus')}
${text(72, 160, 'Plasmodium', { anchor: 'middle', size: 17 })}
${text(238, 24, 'Nucleus divides many times', { anchor: 'middle', size: 17 })}
${text(238, 290, 'Many daughter cells at once', { anchor: 'middle' })}`);

// 3. Chromatin (a cell that is not dividing) and chromosomes (a cell about to divide), after Fig. 2.12.
const nucleusBig = (inside) => `
<path d="M50 150 C46 92 104 52 180 56 C256 60 316 98 312 150 C308 206 254 246 180 242 C106 238 54 204 50 150Z" fill="${CYTO}" stroke="${INK}" stroke-width="1.6"/>
<circle cx="180" cy="150" r="76" fill="${NUC}" stroke="${INK}" stroke-width="2"/><circle cx="180" cy="150" r="70" fill="none" stroke="${INK}" stroke-width="1"/>
${inside}`;
const threads = [
  'M120 130 C140 100 160 160 185 120 S220 100 236 140',
  'M130 180 C150 150 170 200 196 170 S226 150 240 176',
  'M140 100 C170 120 150 150 178 160 S200 200 230 196',
  'M118 156 C134 176 160 120 190 140 S222 190 246 156',
  'M160 88 C150 120 196 130 174 166 S150 200 172 218',
  'M200 92 C220 120 186 150 214 176 S236 200 206 214',
  'M146 210 C170 196 160 176 190 190 S220 220 238 120',
].map((d) => `<path d="${d}" fill="none" stroke="#6b4e94" stroke-width="1.6"/>`).join('');
save('chromatin', nucleusBig(`${threads}
${label(200, 176, 200, 258, '', 'middle')}${text(200, 282, 'Chromatin: thin tangled threads', { anchor: 'middle' })}
${label(126, 104, 70, 26, 'Nucleus')}`));
const xChromo = (x, y, color, len, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-6 -${len} Q0 0 -6 ${len} M6 -${len} Q0 0 6 ${len}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round"/><circle r="3.5" fill="${INK}"/></g>`;
save('chromosome', nucleusBig(`
${xChromo(148, 120, RED, 24, -20)}${xChromo(206, 118, BLUE, 24, 25)}${xChromo(150, 186, RED, 14, 60)}${xChromo(210, 182, BLUE, 14, -50)}
${label(212, 186, 200, 258, '', 'middle')}${text(200, 282, 'Chromosomes: short, thick rods', { anchor: 'middle' })}
${label(126, 104, 70, 26, 'Nucleus')}`));

// 4. Diploid (a body cell: chromosomes in pairs) and haploid (a gamete: one of each pair).
const bigCell = (set, pairs) => `
<circle cx="170" cy="138" r="104" fill="${CYTO}" stroke="${INK}" stroke-width="2"/>
<circle cx="170" cy="138" r="62" fill="${NUC}" stroke="${INK}" stroke-width="1.5"/>
${set.map(([x, y, c, l]) => `<line x1="${x}" y1="${y - (l ? 20 : 11)}" x2="${x}" y2="${y + (l ? 20 : 11)}" stroke="${c}" stroke-width="7" stroke-linecap="round"/>`).join('')}
${pairs}`;
save('diploid', bigCell([[140, 122, RED, true], [156, 122, BLUE, true], [186, 152, RED, false], [202, 152, BLUE, false]], `
${label(156, 108, 300, 60, 'Long pair')}
${label(202, 146, 300, 140, 'Short pair')}
${text(170, 282, 'Human body cell: 46 (23 pairs)', { anchor: 'middle' })}`));
save('haploid', bigCell([[148, 122, RED, true], [194, 152, BLUE, false]], `
${label(148, 108, 300, 60, 'One long')}
${label(194, 146, 300, 140, 'One short')}
${text(170, 282, 'Human gamete: 23', { anchor: 'middle' })}`));

console.log('drew the cell-division diagrams');
