/** "Differentiate between" questions. Points and key words follow the NCERT book (Control and Coordination); see docs/pyq/neuron.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/neuron.mjs), made after NCERT Figs. 6.1, 6.2 and 6.4. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, Ch. 6 Control and Coordination (6.1, 6.1.1, 6.2.1)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'reflex-voluntary',
    ask: 'Differentiate between a reflex action and a voluntary action such as walking.',
    heads: ['Reflex', 'Walking'],
    idea: ['Sudden; done without thinking', 'Thought out; we decide to do it'],
    sides: [draw('Reflex arc: hand pulled from a flame', 'reflex'), draw('Walking: the brain gives the order', 'voluntary')],
    points: [
      { what: 'Thinking', a: 'Done without thinking about it', b: 'Based on deciding what to do next' },
      { what: 'Controlled by', a: 'Spinal cord (reflex arc)', b: 'Brain (fore-brain)' },
      { what: 'Speed', a: 'Very quick', b: 'Slower: the brain must think first' },
      { what: 'Example', a: 'Pulling the hand back from a flame', b: 'Walking, writing, moving a chair' },
    ],
    remember: 'Reflex = the spinal cord answers at once, the brain is told later. Walking = the brain thinks first.',
    source: BOOK,
  },
  {
    id: 'sensory-motor',
    ask: 'Differentiate between a sensory neuron and a motor neuron.',
    heads: ['Sensory', 'Motor'],
    idea: ['Brings the message in to the spinal cord', 'Takes the order out to the muscle'],
    sides: [draw('Sensory neuron in the reflex arc', 'sensory'), draw('Motor neuron in the reflex arc', 'motor')],
    points: [
      { what: 'Carries the impulse', a: 'From receptor to spinal cord', b: 'From spinal cord to effector' },
      { what: 'Starts at', a: 'Receptor, e.g. in the skin', b: 'Spinal cord (CNS)' },
      { what: 'Ends at', a: 'Spinal cord', b: 'Effector: a muscle or gland' },
      { what: 'Book’s other name', a: 'The nerve that detects (input)', b: 'The nerve that moves muscles (output)' },
    ],
    remember: 'Sensory = Senses, comes IN from the skin. Motor = Moves, goes OUT to the muscle.',
    source: 'NCERT Class 10 Science, Ch. 6 Control and Coordination (6.1.1 and Fig. 6.2 Reflex arc)',
  },
  {
    id: 'dendrite-axon',
    ask: 'Differentiate between the dendrite and the axon of a neuron.',
    heads: ['Dendrite', 'Axon'],
    idea: ['Short branches that take in the message', 'One long fibre that carries it away'],
    sides: [draw('A neuron: dendrites', 'dendrite'), draw('A neuron: axon', 'axon')],
    points: [
      { what: 'Shape', a: 'Short and much branched', b: 'A single long fibre' },
      { what: 'Number', a: 'Many on one neuron', b: 'One on each neuron' },
      { what: 'Direction', a: 'Carries the impulse to the cell body', b: 'Carries it away from the cell body' },
      { what: 'Job', a: 'Acquires information (receives)', b: 'Passes it on at its nerve endings' },
    ],
    remember: 'The impulse runs Dendrite → cell body → Axon: "D before A", just like the alphabet.',
    source: BOOK,
  },
  {
    id: 'plant-leg',
    ask: 'Differentiate between movement in a sensitive plant and movement in our legs.',
    heads: ['Touch-me-not', 'Our legs'],
    idea: ['Leaflets fold when touched; no nerves', 'Muscles move the leg on a nerve impulse'],
    sides: [draw('Touch-me-not: leaflets fold', 'plant'), draw('Leg: nerve and muscle', 'leg')],
    points: [
      { what: 'Nerves and muscles', a: 'None', b: 'Present' },
      { what: 'Message passed by', a: 'Electrical-chemical, cell to cell', b: 'Electrical impulse along nerves' },
      { what: 'How cells change shape', a: 'Change the amount of water in them', b: 'Proteins make muscle cells shorter' },
      { what: 'Control', a: 'Not voluntary', b: 'Voluntary: we decide to move' },
    ],
    remember: 'Plants have no nerves and no muscles: water does the work. Legs use nerves plus shortening muscle cells.',
    source: BOOK,
  },
];
