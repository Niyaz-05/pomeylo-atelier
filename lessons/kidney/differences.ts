/** "Differentiate between" questions. Points and key words follow the NCERT book (Class 10 Life Processes, Excretion); see docs/pyq/kidney.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/kidney.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, ch 5 Life Processes (Excretion in human beings)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'ureter-urethra',
    ask: 'Differentiate between the ureter and the urethra.',
    heads: ['Ureter', 'Urethra'],
    idea: ['Takes urine from a kidney to the bladder', 'Lets stored urine out of the body'],
    sides: [draw('The two ureters', 'ureter'), draw('The urethra', 'urethra')],
    points: [
      { what: 'Number', a: 'Two (one from each kidney)', b: 'One' },
      { what: 'From and to', a: 'Kidney to urinary bladder', b: 'Urinary bladder to outside' },
      { what: 'Job', a: 'Carries urine as it is made', b: 'Releases urine that was stored' },
      { what: 'Control', a: 'Urine flows down all the time', b: 'We can usually control the urge', beyond: true },
    ],
    remember: 'URETER comes first in the path (kidney to bladder); URETHRA is the Exit tube at the end.',
    source: BOOK,
  },
  {
    id: 'filtration-reabsorption',
    ask: 'Differentiate between filtration and reabsorption in a nephron.',
    heads: ['Filtration', 'Reabsorption'],
    idea: ['Liquid is filtered out of the blood', 'Useful things are taken back into the blood'],
    sides: [draw('Filtration at Bowman’s capsule', 'filtration'), draw('Reabsorption along the tube', 'reabsorption')],
    points: [
      { what: 'Where', a: 'Glomerulus, into Bowman’s capsule', b: 'Along the tube of the nephron' },
      { what: 'Direction', a: 'Out of the blood, into the nephron', b: 'Out of the tube, back into the blood' },
      { what: 'What moves', a: 'Water, glucose, salts, urea, amino acids', b: 'Glucose, amino acids, salts, much water' },
      { what: 'Amount a day', a: 'About 180 L of filtrate', b: 'All but a litre or two of it' },
    ],
    remember: 'Filter first, then take back the good stuff. What is left over (with urea) is urine.',
    source: BOOK,
  },
  {
    id: 'alveoli-nephron',
    ask: 'Compare alveoli in the lungs and nephrons in the kidneys.',
    heads: ['Alveoli', 'Nephrons'],
    idea: ['Thin air sacs where gases are exchanged', 'Filter units that make urine from blood'],
    sides: [draw('Alveoli with their capillaries', 'alveoli'), draw('A nephron', 'nephron')],
    points: [
      { what: 'Shape', a: 'Balloon-like air sacs', b: 'Coiled tube with a cup-shaped end' },
      { what: 'Blood vessels', a: 'Network of capillaries in the walls', b: 'Cluster of capillaries in the cup' },
      { what: 'Waste removed', a: 'Carbon dioxide', b: 'Nitrogen wastes: urea, uric acid' },
      { what: 'Taken into blood', a: 'Oxygen', b: 'Glucose, amino acids, salts, water' },
      { what: 'Common design', a: 'Very thin walls, huge surface', b: 'Very thin-walled capillaries, many units' },
    ],
    remember: 'Both are thin walls wrapped in capillaries: alveoli swap gases, nephrons filter and take back.',
    source: `${BOOK} (end-of-chapter exercise 13); Respiration`,
  },
];
