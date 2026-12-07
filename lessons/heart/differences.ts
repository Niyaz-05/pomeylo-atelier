/** "Differentiate between" questions. Points and key words follow the NCERT book (Life Processes); see docs/PYQ.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/heart.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, Life Processes (Transportation in human beings)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'artery-vein',
    ask: 'Differentiate between arteries and veins.',
    heads: ['Arteries', 'Veins'],
    idea: ['Take blood away from the heart', 'Bring blood back to the heart'],
    sides: [draw('An artery, cut across', 'artery'), draw('A vein, cut across and opened', 'vein')],
    points: [
      { what: 'Direction of blood', a: 'Away from the heart to the organs', b: 'From the organs back to the heart' },
      { what: 'Wall', a: 'Thick and elastic', b: 'Thin; thick walls are not needed' },
      { what: 'Blood pressure', a: 'High', b: 'Low' },
      { what: 'Valves', a: 'Not present', b: 'Present, so blood flows only one way' },
    ],
    remember: 'A for Artery, A for Away. Veins bring blood back, and their valves stop it slipping backwards.',
    asked: [{ year: 2011, paper: 'All India', marks: 3 }, { year: 2013, paper: 'All India', marks: 3 }],
    source: BOOK,
  },
  {
    id: 'blood-lymph',
    ask: 'Differentiate between blood and lymph (tissue fluid).',
    heads: ['Blood', 'Lymph'],
    idea: ['Red fluid pumped round inside blood vessels', 'Colourless fluid that has escaped into the tissues'],
    sides: [draw('Blood in a capillary', 'blood'), draw('Lymph between body cells', 'lymph')],
    points: [
      { what: 'Colour', a: 'Red', b: 'Colourless' },
      { what: 'Cells', a: 'Red cells, white cells and platelets', b: 'Some blood cells that escape from capillaries' },
      { what: 'Protein', a: 'Plasma has more protein', b: 'Contains less protein' },
      { what: 'Where it flows', a: 'In arteries, veins and capillaries', b: 'Between cells, then in lymph vessels' },
      { what: 'Job', a: 'Carries oxygen, food, CO₂ and wastes', b: 'Carries fat from intestine; drains extra fluid' },
    ],
    remember: 'Lymph is like blood plasma that has leaked out: colourless, with less protein.',
    source: BOOK,
  },
  {
    id: 'systolic-diastolic',
    ask: 'Differentiate between systolic pressure and diastolic pressure.',
    heads: ['Systolic', 'Diastolic'],
    idea: ['Pressure while the ventricle squeezes', 'Pressure while the ventricle relaxes'],
    sides: [draw('Ventricle contracting: 120', 'systolic'), draw('Ventricle relaxing: 80', 'diastolic')],
    points: [
      { what: 'When it is measured', a: 'During ventricular systole (contraction)', b: 'During ventricular diastole (relaxation)' },
      { what: 'Where', a: 'Inside the artery', b: 'Inside the artery' },
      { what: 'Normal value', a: 'About 120 mm of Hg', b: 'About 80 mm of Hg' },
    ],
    remember: '120 over 80: the bigger number is the squeeze (systole), the smaller one is the rest (diastole).',
    source: BOOK,
  },
  {
    id: 'atrium-ventricle',
    ask: 'Differentiate between atria and ventricles.',
    heads: ['Atria', 'Ventricles'],
    idea: ['Upper chambers that collect blood', 'Lower chambers that pump blood out'],
    sides: [draw('The atria, upper chambers', 'atria'), draw('The ventricles, lower chambers', 'ventricles')],
    points: [
      { what: 'Position', a: 'Upper chambers', b: 'Lower chambers' },
      { what: 'Wall', a: 'Thin', b: 'Thicker and muscular' },
      { what: 'Job', a: 'Receive blood and pass it down', b: 'Pump blood to the lungs and body' },
      { what: 'Why the wall differs', a: 'Push blood only into the chamber below', b: 'Must push blood into various organs' },
    ],
    remember: 'Atria Accept blood; ventricles Throw it out, so ventricles need the thicker walls.',
    source: BOOK,
  },
  {
    id: 'single-double',
    ask: 'Differentiate between single circulation (fish) and double circulation (humans).',
    heads: ['Single (fish)', 'Double (humans)'],
    idea: ['Blood passes through the heart once in a round', 'Blood passes through the heart twice in a round'],
    sides: [draw('Single circulation in a fish', 'single'), draw('Double circulation in humans', 'double')],
    points: [
      { what: 'Times through the heart', a: 'Once in each cycle', b: 'Twice in each cycle' },
      { what: 'Heart chambers', a: 'Two', b: 'Four' },
      { what: 'Where blood gets oxygen', a: 'In the gills', b: 'In the lungs' },
      { what: 'After taking oxygen', a: 'Goes straight to the body', b: 'Returns to the heart, then to the body' },
    ],
    remember: 'Double circulation = two trips through the heart: one to the lungs, one to the body.',
    source: BOOK,
  },
];
