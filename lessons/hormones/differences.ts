/** "Differentiate between" questions. Points and key words follow the NCERT book (Control and Coordination); see docs/pyq/hormones.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/hormones.mjs). */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 10 Science, Ch. 6 Control and Coordination (6.2, 6.3)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'nervous-hormonal',
    ask: 'Compare and contrast nervous and hormonal control in animals.',
    heads: ['Nervous', 'Hormonal'],
    idea: ['Electrical impulses along nerve cells', 'Chemical messengers carried in the blood'],
    sides: [draw('Nervous control: nerve to muscle', 'nervous'), draw('Hormonal control: gland, blood, organs', 'hormonal')],
    points: [
      { what: 'Message', a: 'Electrical impulse', b: 'Chemical (hormone)' },
      { what: 'Travels by', a: 'Nerve cells (neurons)', b: 'Blood' },
      { what: 'Speed', a: 'Very fast', b: 'Slower' },
      { what: 'Reaches', a: 'Only cells joined by nerves', b: 'All cells of the body' },
      { what: 'Lasts', a: 'Short; cells must reset between impulses', b: 'Steady and persistent' },
    ],
    remember: 'Nerves = a phone call to one person: fast, short. Hormones = a radio message: slower, but everyone hears it.',
    source: BOOK,
  },
  {
    id: 'endocrine-exocrine',
    ask: 'Differentiate between endocrine and exocrine glands.',
    heads: ['Endocrine', 'Exocrine'],
    idea: ['Pour hormones straight into the blood', 'Pour juices out through a tube (duct)'],
    sides: [draw('Endocrine gland: no duct', 'endocrine'), draw('Exocrine gland: with a duct', 'exocrine')],
    points: [
      { what: 'Duct (tube)', a: 'None: ductless', b: 'Present', beyond: true },
      { what: 'Secretion goes', a: 'Directly into the blood', b: 'Through the duct, e.g. into the gut', beyond: true },
      { what: 'Makes', a: 'Hormones', b: 'Juices with enzymes' },
      { what: 'Examples', a: 'Thyroid, pituitary, adrenal', b: 'Salivary glands, glands in stomach wall' },
    ],
    remember: 'ENDOcrine = ENDs up in the blood. EXOcrine = EXits through a tube. The pancreas does both jobs.',
    source: 'NCERT Class 10 Science, Ch. 6 Control and Coordination (6.3) and Ch. 5 Life Processes (digestion)',
  },
  {
    id: 'auxin-abscisic',
    ask: 'Differentiate between auxin and abscisic acid.',
    heads: ['Auxin', 'Abscisic acid'],
    idea: ['A plant hormone that promotes growth', 'A plant hormone that inhibits growth'],
    sides: [draw('Auxin: the shoot bends to light', 'auxin'), draw('Abscisic acid: leaves wilt', 'abscisic')],
    points: [
      { what: 'Effect on growth', a: 'Promotes growth', b: 'Inhibits growth' },
      { what: 'What it does', a: 'Helps cells grow longer', b: 'Signals the plant to stop growing' },
      { what: 'You can see', a: 'Shoot bending towards light', b: 'Wilting of leaves' },
    ],
    remember: 'Auxin = Up and growing towards light. Abscisic acid = Stop sign: growth stops, leaves wilt.',
    source: 'NCERT Class 10 Science, Ch. 6 Control and Coordination (6.2.2 Movement Due to Growth)',
  },
  {
    id: 'plant-animal',
    ask: 'Differentiate between plant hormones and animal hormones.',
    heads: ['In plants', 'In animals'],
    idea: ['Diffuse from where they are made', 'Carried in the blood from glands'],
    sides: [draw('Plant: hormone made at the shoot tip', 'plant-hormone'), draw('Animal: insulin from the pancreas', 'animal-hormone')],
    points: [
      { what: 'Made by', a: 'Cells at places such as the shoot tip', b: 'Endocrine glands' },
      { what: 'Reach the target by', a: 'Diffusing to the area of action', b: 'Travelling in the blood' },
      { what: 'Control', a: 'Growth, development, tropic movements', b: 'Growth, metabolism, sugar, fight or flight' },
      { what: 'Examples', a: 'Auxin, gibberellin, cytokinin', b: 'Insulin, thyroxin, adrenaline' },
    ],
    remember: 'Plants have no blood, so their hormones simply diffuse. Animals send hormones by blood, like letters by post.',
    source: BOOK,
  },
];
