/**
 * "Differentiate between" questions. Points and key words follow the NCERT books (Class 10 How do Organisms
 * Reproduce?; Class 9 Reproduction); see docs/pyq/reproductive.md. Child-safe on purpose: the drawings show only
 * single cells, single-celled organisms and flowers.
 */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/reproductive.mjs), made after NCERT Figs. 7.1, 7.2, 7.8 and 11.13. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, Ch. 7 How do Organisms Reproduce?';

export const DIFFERENCES: Difference[] = [
  {
    id: 'asexual-sexual',
    ask: 'Differentiate between asexual and sexual reproduction.',
    heads: ['Asexual', 'Sexual'],
    idea: ['One parent makes copies of itself', 'Two gametes fuse to start a new life'],
    sides: [draw('Asexual: one Amoeba becomes two', 'asexual'), draw('Sexual: two gametes form a zygote', 'sexual')],
    points: [
      { what: 'Parents', a: 'A single individual', b: 'Two individuals' },
      { what: 'Gametes (germ cells)', a: 'Not formed', b: 'Formed; they fuse (fertilisation)' },
      { what: 'Offspring', a: 'Very like the parent', b: 'Show more variation' },
      { what: 'Examples', a: 'Fission in Amoeba, budding in Hydra', b: 'Flowering plants, humans' },
    ],
    remember: 'A-sexual = Alone: one parent, copies. Sexual = two parents, gametes join, more variety.',
    source: BOOK,
  },
  {
    id: 'binary-multiple',
    ask: 'How does binary fission differ from multiple fission?',
    heads: ['Binary', 'Multiple'],
    idea: ['One cell splits into two', 'One cell divides into many at once'],
    sides: [draw('Binary fission in Amoeba', 'binary'), draw('Multiple fission in Plasmodium', 'multiple')],
    points: [
      { what: 'Daughter cells', a: 'Two', b: 'Many' },
      { what: 'How', a: 'Splits into two equal halves', b: 'Divides into many cells simultaneously' },
      { what: 'Example', a: 'Amoeba, Leishmania, many bacteria', b: 'Plasmodium (malarial parasite)' },
      { what: 'Covering (cyst)', a: 'Not formed', b: 'Formed round the cell', beyond: true },
    ],
    remember: 'BI = two (like a bicycle’s two wheels). MULTIPLE = many. Amoeba makes 2, Plasmodium makes many.',
    source: 'NCERT Class 10 Science, Ch. 7 (7.2.1 Fission, Figs. 7.1 and 7.2)',
  },
  {
    id: 'self-cross',
    ask: 'Differentiate between self-pollination and cross-pollination.',
    heads: ['Self', 'Cross'],
    idea: ['Pollen reaches a stigma on the same plant', 'Pollen reaches a flower of another plant'],
    sides: [draw('Self-pollination in one flower', 'self'), draw('Cross-pollination between two plants', 'cross')],
    points: [
      { what: 'Pollen goes to', a: 'Same flower, or another on same plant', b: 'A flower on another plant, same kind' },
      { what: 'Plants needed', a: 'One', b: 'Two' },
      { what: 'Agents', a: 'Usually not needed', b: 'Wind, water or animals' },
      { what: 'Variation', a: 'Less', b: 'More: two parents mix', beyond: true },
    ],
    remember: 'Self = stays at home (same plant). Cross = crosses over to another plant, carried by wind, water or animals.',
    source: 'NCERT Class 10 Science, Ch. 7 (7.3.2); Class 9 Science (Exploration), Ch. 11 (11.2.3, Fig. 11.13)',
  },
  {
    id: 'pollination-fertilisation',
    ask: 'How is the process of pollination different from fertilisation?',
    heads: ['Pollination', 'Fertilisation'],
    idea: ['Pollen moves from anther to stigma', 'Male germ cell fuses with the egg cell'],
    sides: [draw('Pollination: anther to stigma', 'pollination'), draw('Fertilisation: inside the ovule', 'fertilisation')],
    points: [
      { what: 'What happens', a: 'Transfer of pollen grains', b: 'Fusion of male and female germ cells' },
      { what: 'Where', a: 'From anther to stigma', b: 'In the ovule, inside the ovary' },
      { what: 'Order', a: 'Comes first', b: 'Follows pollination' },
      { what: 'Result', a: 'Pollen tube grows to the ovary', b: 'Zygote, which grows into the embryo' },
    ],
    remember: 'Pollination = pollen travels (a journey). Fertilisation = germ cells fuse (they meet). Journey first, then meeting.',
    source: 'NCERT Class 10 Science, Ch. 7 (7.3.2, Fig. 7.8)',
  },
  {
    id: 'male-female-gamete',
    ask: 'Differentiate between the male gamete and the female gamete.',
    heads: ['Male (sperm)', 'Female (egg)'],
    idea: ['Small germ cell that can move', 'Large germ cell with stored food'],
    sides: [draw('Male gamete: a sperm cell', 'sperm'), draw('Female gamete: the egg cell', 'egg')],
    points: [
      { what: 'Size', a: 'Small', b: 'Large' },
      { what: 'Movement', a: 'Motile (can swim)', b: 'Does not move' },
      { what: 'Stored food', a: 'Little', b: 'Contains the food stores' },
      { what: 'In humans', a: 'Sperm, made in the testes', b: 'Egg (ovum), made in the ovaries' },
    ],
    remember: 'Male gamete = motile messenger. Female gamete = big lunch box: it carries the food for the zygote.',
    source: 'NCERT Class 10 Science, Ch. 7 (7.3.1 Why the Sexual Mode of Reproduction?)',
  },
];
