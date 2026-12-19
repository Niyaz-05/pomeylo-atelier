/** "Differentiate between" questions. Points and key words follow the NCERT books (Class 7 Life Processes in Animals, Class 10 Life Processes); see docs/pyq/digestion.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/digestion.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK7 = 'NCERT Class 7 Science (Curiosity), ch 9 Life Processes in Animals (Digestion)';
const BOOK10 = 'NCERT Class 10 Science, ch 5 Life Processes (Nutrition in human beings)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'small-large-intestine',
    ask: 'Differentiate between the small intestine and the large intestine.',
    heads: ['Small intestine', 'Large intestine'],
    idea: ['Long and narrow: finishes digestion, absorbs food', 'Short and wide: absorbs water from what is left'],
    sides: [draw('Small intestine, cut open', 'small-intestine'), draw('Large intestine, same scale', 'large-intestine')],
    points: [
      { what: 'Length', a: 'Longer: about 6 m', b: 'Shorter: about 1.5 m' },
      { what: 'Width', a: 'Narrower', b: 'Wider (so it is "large")' },
      { what: 'Inner lining', a: 'Finger-like villi', b: 'No villi', beyond: true },
      { what: 'Job', a: 'Completes digestion; absorbs nutrients', b: 'Absorbs water and some salts' },
      { what: 'What leaves it', a: 'Undigested food, into the large intestine', b: 'Semi-solid stool, out through the anus' },
    ],
    remember: '"Small" is the long thin one that absorbs FOOD; "large" is the short fat one that absorbs WATER.',
    source: `${BOOK7}; ${BOOK10}`,
  },
  {
    id: 'mouth-stomach',
    ask: 'Differentiate between digestion in the mouth and digestion in the stomach.',
    heads: ['In the mouth', 'In the stomach'],
    idea: ['Saliva starts digesting starch', 'Gastric juice starts digesting protein'],
    sides: [draw('The mouth', 'mouth'), draw('The stomach', 'stomach')],
    points: [
      { what: 'Juice', a: 'Saliva, from salivary glands', b: 'From gastric glands in the stomach wall' },
      { what: 'Enzyme', a: 'Salivary amylase', b: 'Pepsin' },
      { what: 'Food digested', a: 'Starch into simple sugar', b: 'Proteins' },
      { what: 'Acid', a: 'None', b: 'Hydrochloric acid; mucus protects lining' },
      { what: 'Mixing', a: 'Teeth crush; tongue mixes with saliva', b: 'Muscular walls churn the food' },
    ],
    remember: 'Mouth: Saliva on Starch (S and S). Stomach: Pepsin on Protein (P and P), helped by acid.',
    source: `${BOOK10}; ${BOOK7}`,
  },
  {
    id: 'bile-pancreatic',
    ask: 'Differentiate between bile and pancreatic juice.',
    heads: ['Bile', 'Pancreatic juice'],
    idea: ['From the liver: breaks fat into small drops', 'From the pancreas: enzymes for proteins and fats'],
    sides: [draw('Bile acting on fat', 'bile'), draw('Pancreatic juice in the intestine', 'pancreatic')],
    points: [
      { what: 'Made by', a: 'Liver', b: 'Pancreas' },
      { what: 'Enzymes', a: 'None (bile salts)', b: 'Trypsin and lipase', beyond: true },
      { what: 'Action on proteins', a: 'None', b: 'Trypsin digests them' },
      { what: 'Action on fats', a: 'Breaks big globules into small ones', b: 'Lipase breaks down emulsified fats' },
      { what: 'Acid from stomach', a: 'Makes the food alkaline', b: 'Also basic; helps neutralise acid' },
    ],
    remember: 'Bile is like soap: it breaks fat into droplets but digests nothing. Pancreatic juice brings the enzymes.',
    source: `${BOOK10}; ${BOOK7}`,
  },
];
