/** "Differentiate between" questions. Points and key words follow the NCERT books; see docs/pyq/flower.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/flower.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const C10 = 'NCERT Class 10 Science, ch 7 How do Organisms Reproduce? (7.3.2, Fig. 7.7, 7.8)';
const C9 = 'NCERT Class 9 Exploration, ch 11 Reproduction: How Life Continues (11.2.2 to 11.2.5)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'pollination-fertilisation',
    ask: 'Differentiate between pollination and fertilisation.',
    heads: ['Pollination', 'Fertilisation'],
    idea: ['Pollen is carried from anther to stigma', 'Male and female germ-cells fuse'],
    sides: [draw('Pollination: anther to stigma', 'pollination'), draw('Fertilisation: inside the ovule', 'fertilisation')],
    points: [
      { what: 'What happens', a: 'Pollen moves from anther to stigma', b: 'Male germ-cell fuses with the egg cell' },
      { what: 'Where', a: 'Outside, on the stigma', b: 'Inside the ovary, in the ovule' },
      { what: 'Helped by', a: 'Wind, water or animals', b: 'A pollen tube that grows down the style' },
      { what: 'Result', a: 'Pollen lands on the stigma', b: 'A zygote, which grows into the embryo' },
      { what: 'Order', a: 'Happens first', b: 'Happens after pollination' },
    ],
    remember: 'Pollination = Pollen Placed on the stigma. Fertilisation = Fusion of germ-cells inside the ovule.',
    asked: [{ year: 2019, paper: 'All India' }],
    source: C10,
  },
  {
    id: 'self-cross',
    ask: 'Differentiate between self-pollination and cross-pollination.',
    heads: ['Self', 'Cross'],
    idea: ['Pollen reaches the stigma of the same flower', 'Pollen reaches a flower of another plant'],
    sides: [draw('Self-pollination in one flower', 'self'), draw('Cross-pollination between two plants', 'cross')],
    points: [
      { what: 'Pollen goes to', a: 'Stigma of the same flower', b: 'Stigma of a flower on another plant' },
      { what: 'Plants needed', a: 'One', b: 'Two of the same kind' },
      { what: 'Carriers', a: 'Pollen need not leave the flower', b: 'Wind, water or animals carry the pollen' },
      { what: 'Young plants', a: 'Little variation', b: 'More variation', beyond: true },
    ],
    remember: 'Self = my own pollen. Cross = pollen crosses over to another plant.',
    asked: [{ year: 2020, paper: 'Delhi' }],
    source: `${C10}; ${C9}`,
  },
  {
    id: 'unisexual-bisexual',
    ask: 'Differentiate between unisexual and bisexual flowers.',
    heads: ['Unisexual', 'Bisexual'],
    idea: ['Has stamens OR a pistil', 'Has both stamens AND a pistil'],
    sides: [draw('Unisexual flower with stamens only, cut lengthwise', 'unisexual'), draw('Bisexual flower, cut lengthwise', 'bisexual')],
    points: [
      { what: 'Reproductive parts', a: 'Either stamens or pistil', b: 'Both stamens and pistil' },
      { what: 'Examples', a: 'Papaya, watermelon', b: 'Hibiscus, mustard' },
      { what: 'Self-pollination', a: 'Not possible within the flower', b: 'Possible within the flower', beyond: true },
    ],
    remember: 'Uni = one (like a unicycle): one kind of part. Bi = two (like a bicycle): both parts.',
    source: C10,
  },
  {
    id: 'stamen-pistil',
    ask: 'Differentiate between a stamen and a pistil.',
    heads: ['Stamen', 'Pistil'],
    idea: ['Male part of the flower: makes pollen', 'Female part of the flower: holds the ovules'],
    sides: [draw('A stamen', 'stamen'), draw('A pistil, cut lengthwise', 'pistil')],
    points: [
      { what: 'Sex', a: 'Male reproductive part', b: 'Female reproductive part' },
      { what: 'Parts', a: 'Filament and anther', b: 'Stigma, style and ovary' },
      { what: 'Makes', a: 'Pollen grains (male germ-cells)', b: 'Ovules, each with an egg cell' },
      { what: 'Position', a: 'Around the pistil', b: 'In the centre of the flower' },
      { what: 'After fertilisation', a: 'Shrivels and falls off', b: 'Ovary ripens into the fruit' },
    ],
    remember: 'StaMEN = MEN = male. Pistil is in the centre and holds the eggs (ovules).',
    source: `${C10}; ${C9}`,
  },
];
