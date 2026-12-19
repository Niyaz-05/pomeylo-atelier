/** "Differentiate between" questions. Points and key words follow the NCERT book (Class 9 Tissues in Action, muscular tissue); see docs/pyq/muscles.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/muscles.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 9 Science (Exploration), ch 3 Tissues in Action (Can we control movement in our body?)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'voluntary-involuntary',
    ask: 'Differentiate between voluntary and involuntary muscles.',
    heads: ['Voluntary', 'Involuntary'],
    idea: ['Work when we choose', 'Work on their own, without our control'],
    sides: [draw('Voluntary: the biceps on the arm bones', 'arm'), draw('Involuntary: muscle in the gut wall', 'gut')],
    points: [
      { what: 'Control', a: 'Under our conscious control', b: 'Work automatically' },
      { what: 'Examples of work', a: 'Running, writing, lifting', b: 'Moving food in gut; heartbeat' },
      { what: 'Where', a: 'Attached to the skeleton', b: 'Stomach, intestines; heart' },
      { what: 'Kind of muscle', a: 'Skeletal (striated) muscle', b: 'Smooth muscle and cardiac muscle' },
    ],
    remember: 'Voluntary = Volunteer: they only work when you decide. Involuntary ones never ask you.',
    source: BOOK,
  },
  {
    id: 'striated-smooth',
    ask: 'Differentiate between striated (skeletal) and smooth muscle cells.',
    heads: ['Striated', 'Smooth'],
    idea: ['Long striped fibres with many nuclei', 'Spindle-shaped cells, one nucleus, no stripes'],
    sides: [draw('Striated (skeletal) muscle fibres', 'skeletal'), draw('Smooth muscle cells', 'smooth')],
    points: [
      { what: 'Shape', a: 'Long, cylindrical, unbranched', b: 'Spindle-shaped' },
      { what: 'Nuclei', a: 'Many in each fibre', b: 'One in each cell' },
      { what: 'Stripes', a: 'Light and dark bands', b: 'No striations' },
      { what: 'Where', a: 'Attached to bones', b: 'Stomach and intestines' },
      { what: 'Movement', a: 'Voluntary', b: 'Involuntary: slow and continuous' },
    ],
    remember: 'Striated = Striped. Smooth = no stripes, pointed at both ends like a spindle.',
    source: BOOK,
  },
  {
    id: 'skeletal-cardiac',
    ask: 'Differentiate between skeletal muscle and cardiac muscle.',
    heads: ['Skeletal', 'Cardiac'],
    idea: ['Moves bones when we choose', 'Beats the heart all through life'],
    sides: [draw('Skeletal muscle fibres', 'skeletal'), draw('Cardiac muscle fibres', 'cardiac')],
    points: [
      { what: 'Branching', a: 'Unbranched', b: 'Branched' },
      { what: 'Nuclei', a: 'Many in each fibre', b: 'One in each cell' },
      { what: 'Stripes', a: 'Clear light and dark bands', b: 'Faint striations' },
      { what: 'Control', a: 'Voluntary', b: 'Involuntary' },
      { what: 'Tiredness', a: 'Can tire; lactic acid gives cramps', b: 'Works rhythmically without fatigue' },
    ],
    remember: 'Cardiac fibres branch and join like a net, and they never take a rest.',
    source: `${BOOK}; NCERT Class 10 Science, ch 5 Life Processes (lactic acid)`,
  },
];
