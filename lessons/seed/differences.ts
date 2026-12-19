/** "Differentiate between" questions. Points and key words follow the NCERT books; see docs/pyq/seed.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/seed.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const C10 = 'NCERT Class 10 Science, ch 7 How do Organisms Reproduce? (7.3.2, Fig. 7.9)';
const C9 = 'NCERT Class 9 Exploration, ch 11 Reproduction: How Life Continues (11.2.5, Fig. 11.15)';
const C6 = 'NCERT Class 6 Curiosity, ch 2 Diversity in the Living World (Fig. 2.6 dicot and monocot seeds)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'ovule-seed',
    ask: 'Differentiate between an ovule and a seed.',
    heads: ['Ovule', 'Seed'],
    idea: ['Inside the ovary, before fertilisation', 'The ovule after fertilisation, with an embryo'],
    sides: [draw('Ovules inside the ovary', 'ovule'), draw('A seed cut open', 'seed')],
    points: [
      { what: 'When', a: 'Before fertilisation', b: 'After fertilisation' },
      { what: 'Holds', a: 'An egg cell (female germ-cell)', b: 'An embryo (the future plant)' },
      { what: 'Coat', a: 'No tough coat', b: 'A tough seed coat' },
      { what: 'Found in', a: 'The ovary of a flower', b: 'The fruit' },
      { what: 'Can it grow?', a: 'No', b: 'Yes: germinates into a seedling' },
    ],
    remember: 'Ovule + fertilisation = seed. The egg inside becomes a baby plant (embryo) with a coat round it.',
    source: `${C10}; ${C9}`,
  },
  {
    id: 'ovary-fruit',
    ask: 'Differentiate between an ovary and a fruit.',
    heads: ['Ovary', 'Fruit'],
    idea: ['Swollen base of the pistil, with ovules', 'The ripened ovary, with seeds'],
    sides: [draw('Ovary in a pea flower, cut open', 'ovary'), draw('Pea fruit (pod), opened', 'fruit')],
    points: [
      { what: 'When', a: 'Before fertilisation', b: 'After fertilisation' },
      { what: 'Holds', a: 'Ovules', b: 'Seeds' },
      { what: 'Part of', a: 'The pistil of a flower', b: 'The plant, after petals and sepals fall' },
      { what: 'Size', a: 'Small', b: 'Grows rapidly and ripens' },
    ],
    remember: 'Ovary becomes fruit, ovule becomes seed: the bigger becomes the bigger, the smaller the smaller.',
    source: `${C10}; ${C9}`,
  },
  {
    id: 'dicot-monocot-seed',
    ask: 'Differentiate between a dicot seed and a monocot seed.',
    heads: ['Dicot seed', 'Monocot seed'],
    idea: ['Two cotyledons: splits into two halves', 'One thin cotyledon: does not split'],
    sides: [draw('Chickpea seed, opened', 'dicot-seed'), draw('Maize grain, cut open', 'monocot-seed')],
    points: [
      { what: 'Cotyledons', a: 'Two', b: 'One, thin' },
      { what: 'After soaking', a: 'Splits into two halves', b: 'Does not split' },
      { what: 'Examples', a: 'Chickpea, gram, pea, bean', b: 'Maize, wheat' },
      { what: 'Leaves of the plant', a: 'Reticulate venation', b: 'Parallel venation' },
      { what: 'Roots of the plant', a: 'Taproot', b: 'Fibrous roots' },
    ],
    remember: 'Di = two, mono = one. Soak a chana: it opens like a book into two cotyledons.',
    source: C6,
  },
  {
    id: 'plumule-radicle',
    ask: 'Differentiate between the plumule and the radicle.',
    heads: ['Plumule', 'Radicle'],
    idea: ['The future shoot of the embryo', 'The future root of the embryo'],
    sides: [draw('Sprouting gram: the plumule', 'plumule'), draw('Sprouting gram: the radicle', 'radicle')],
    points: [
      { what: 'Grows into', a: 'The shoot (stem and leaves)', b: 'The root' },
      { what: 'Direction', a: 'Grows up, towards light', b: 'Grows down, into the soil' },
      { what: 'Looks like', a: 'Tiny folded leaves', b: 'A pointed white tip' },
      { what: 'Comes out', a: 'After the radicle', b: 'First, when the seed sprouts', beyond: true },
    ],
    remember: 'Plumule has a Plume of leaves (up); Radicle makes the Root (down).',
    source: `${C10}; NCERT Class 10 Science, ch 6 Control and Coordination (geotropism)`,
  },
];
