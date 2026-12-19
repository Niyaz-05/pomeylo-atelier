/** "Differentiate between" questions. Points and key words follow the NCERT books (Class 9 Tissues in Action, Class 10 Life Processes); see docs/pyq/blood.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/blood.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const TISSUES = 'NCERT Class 9 Science (Exploration), ch 3 Tissues in Action: connective tissue, blood';
const BOOK10 = 'NCERT Class 10 Science, ch 5 Life Processes (Transportation in human beings)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'rbc-wbc',
    ask: 'Differentiate between red blood cells (RBCs) and white blood cells (WBCs).',
    heads: ['Red cells', 'White cells'],
    idea: ['Carry oxygen round the body', 'Fight germs where there is an infection'],
    sides: [draw('A red blood cell', 'rbc'), draw('A white blood cell, same scale', 'wbc')],
    points: [
      { what: 'Job', a: 'Carry oxygen', b: 'Fight germs' },
      { what: 'What we notice', a: 'The red colour of blood', b: 'Pus and swelling at an infection' },
      { what: 'Pigment', a: 'Haemoglobin (iron-rich)', b: 'No haemoglobin', beyond: true },
      { what: 'Shape and nucleus', a: 'Disc dented on both sides; no nucleus', b: 'Larger; nucleus with lobes', beyond: true },
      { what: 'Number', a: 'By far the most common cells', b: 'Far fewer', beyond: true },
    ],
    remember: 'Red cells are the Red delivery vans of oxygen; White cells are the soldiers that rush to an infection.',
    source: TISSUES,
  },
  {
    id: 'plasma-cells',
    ask: 'Differentiate between plasma and the blood cells (formed elements).',
    heads: ['Plasma', 'Blood cells'],
    idea: ['The liquid part of blood', 'The cells that float in that liquid'],
    sides: [draw('Plasma: the upper layer, close up', 'plasma'), draw('Blood cells: the lower layer, close up', 'cells')],
    points: [
      { what: 'What it is', a: 'A fluid: watery, jelly-like matrix', b: 'RBCs, WBCs and platelets' },
      { what: 'Share of blood', a: 'About 55% of the volume', b: 'About 45% of the volume' },
      { what: 'In a tube that has stood', a: 'Upper, pale layer', b: 'Lower, red layer' },
      { what: 'Carries', a: 'Dissolved food, CO₂, nitrogen wastes, salts', b: 'RBCs carry oxygen' },
    ],
    remember: 'Plasma is the river, cells are the boats: a bit more river (55%) than boats (45%).',
    source: `${TISSUES}; ${BOOK10}`,
  },
  {
    id: 'blood-bone',
    ask: 'Blood and bone are both connective tissues. Differentiate between them.',
    heads: ['Blood', 'Bone'],
    idea: ['A fluid connective tissue', 'A hard connective tissue'],
    sides: [draw('Blood: cells in a fluid matrix', 'blood'), draw('A long bone, with a hard matrix', 'bone')],
    points: [
      { what: 'Matrix', a: 'Watery, soft and jelly-like (plasma)', b: 'Hard, solid and rigid' },
      { what: 'Made of', a: 'Plasma with cells floating in it', b: 'Calcium and phosphorus compounds' },
      { what: 'Shape', a: 'Flows; takes the shape of its vessel', b: 'Keeps its shape' },
      { what: 'Job', a: 'Connects parts by transporting materials', b: 'Gives strength, support and protection' },
    ],
    remember: 'Same family, different matrix: watery in blood, hard as rock in bone.',
    source: TISSUES,
  },
  {
    id: 'rbc-platelet',
    ask: 'Differentiate between red blood cells and platelets.',
    heads: ['Red cells', 'Platelets'],
    idea: ['Carry oxygen', 'Help blood to clot at a cut'],
    sides: [draw('A red blood cell', 'rbc'), draw('Platelets plugging a cut', 'platelets')],
    points: [
      { what: 'Job', a: 'Carry oxygen', b: 'Help blood clot at a cut' },
      { what: 'Why it matters', a: 'All cells get oxygen', b: 'Less blood is lost' },
      { what: 'Size', a: 'Larger discs', b: 'Tiny pieces', beyond: true },
      { what: 'Colour', a: 'Red', b: 'Not red', beyond: true },
    ],
    remember: 'Platelets are Plugs: they patch the leak. Red cells are the oxygen carriers.',
    source: `${BOOK10}; ${TISSUES}`,
  },
];
