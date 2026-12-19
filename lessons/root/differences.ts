/** "Differentiate between" questions. Points and key words follow the NCERT books; see docs/pyq/root.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/root.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const C6 = 'NCERT Class 6 Curiosity, ch 2 Diversity in the Living World (Fig. 2.5 types of roots)';
const C10_5 = 'NCERT Class 10 Science, ch 5 Life Processes (Transportation in plants)';
const C10_6 = 'NCERT Class 10 Science, ch 6 Control and Coordination (tropisms, Fig. 6.6)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'root-stem',
    ask: 'Differentiate between a root and a stem.',
    heads: ['Root', 'Stem'],
    idea: ['Grows down into the soil', 'Grows up into the air, towards light'],
    sides: [draw('A root in the soil', 'root'), draw('A stem with nodes and leaves', 'stem')],
    points: [
      { what: 'Gravity', a: 'Grows towards it (positively geotropic)', b: 'Grows away from it (negatively geotropic)' },
      { what: 'Light', a: 'Bends away from light', b: 'Bends towards light' },
      { what: 'Nodes, leaves, buds', a: 'Absent', b: 'Present: leaves and buds at the nodes' },
      { what: 'Root hairs', a: 'Present near the tip', b: 'Absent' },
      { what: 'Main job', a: 'Takes in water and minerals from soil', b: 'Carries water up and food to all parts' },
    ],
    remember: 'Stems have Nodes (with leaves and buds); roots have hairs. Roots go to the ground, shoots go to the sun.',
    source: `${C10_6}; ${C10_5}; NCERT Class 9 Exploration, ch 3 Tissues in Action (node, root hair)`,
  },
  {
    id: 'tap-fibrous',
    ask: 'Differentiate between a taproot and fibrous roots.',
    heads: ['Taproot', 'Fibrous roots'],
    idea: ['One main root with smaller side roots', 'A bunch of thin roots of similar size'],
    sides: [draw('Taproot of a mustard plant', 'taproot'), draw('Fibrous roots of grass', 'fibrous')],
    points: [
      { what: 'Main root', a: 'One thick main root', b: 'No main root' },
      { what: 'Side roots', a: 'Small side roots grow from the main root', b: 'All roots grow from the base of the stem' },
      { what: 'Examples', a: 'Mustard, hibiscus, chickpea', b: 'Grass, wheat, lemongrass' },
      { what: 'Leaf venation', a: 'Reticulate (net-like)', b: 'Parallel' },
      { what: 'Plant group', a: 'Dicots', b: 'Monocots' },
    ],
    remember: 'Taproot is like a carrot: one big root. Fibrous roots are like a beard: many thin roots.',
    source: C6,
  },
  {
    id: 'pressure-pull',
    ask: 'Differentiate between root pressure and transpiration pull.',
    heads: ['Root pressure', 'Transpiration pull'],
    idea: ['Roots push water up from below', 'Leaves pull water up from above'],
    sides: [draw('Root pressure: pushed from the roots', 'root-pressure'), draw('Transpiration pull: pulled by the leaves', 'transpiration-pull')],
    points: [
      { what: 'Where it starts', a: 'In the roots', b: 'In the leaves' },
      { what: 'How', a: 'Root cells take in ions; water follows', b: 'Water evaporates through stomata: a suction' },
      { what: 'When it matters most', a: 'At night', b: 'In the day, when stomata are open' },
      { what: 'Strength', a: 'Not enough to lift water up tall trees', b: 'Main force moving water up the xylem' },
    ],
    remember: 'Push from the bottom at night (root pressure), pull from the top by day (transpiration pull).',
    source: C10_5,
  },
];
