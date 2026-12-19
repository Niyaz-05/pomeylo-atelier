/** "Differentiate between" questions. Points and key words follow the NCERT books; see docs/pyq/stem.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/stem.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const C10_5 = 'NCERT Class 10 Science, ch 5 Life Processes (Transportation in plants; exercise 12)';
const C10_6 = 'NCERT Class 10 Science, ch 6 Control and Coordination (6.2 Coordination in plants)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'xylem-phloem-transport',
    ask: 'What are the differences between the transport of materials in xylem and phloem?',
    heads: ['Xylem', 'Phloem'],
    idea: ['Carries water and minerals up from the roots', 'Carries food from the leaves to all parts'],
    sides: [draw('Water path: up the xylem', 'xylem'), draw('Food path: through the phloem', 'phloem')],
    points: [
      { what: 'What it carries', a: 'Water and dissolved minerals', b: 'Food (sugars), amino acids and more' },
      { what: 'Direction', a: 'Upwards only: roots to leaves', b: 'Both upwards and downwards' },
      { what: 'Tubes', a: 'Vessels and tracheids', b: 'Sieve tubes, helped by companion cells' },
      { what: 'Energy', a: 'Largely simple physical forces', b: 'Uses energy (from ATP)' },
      { what: 'Driven by', a: 'Transpiration pull and root pressure', b: 'Pressure built up by loading sugar' },
    ],
    remember: 'Xylem: water goes up like a lift. Phloem: food is delivered up and down like a postman.',
    source: C10_5,
  },
  {
    id: 'transpiration-translocation',
    ask: 'Differentiate between transpiration and translocation.',
    heads: ['Transpiration', 'Translocation'],
    idea: ['Loss of water vapour from the leaves', 'Movement of food inside the plant'],
    sides: [draw('Transpiration: vapour leaves through a stoma', 'transpiration'), draw('Translocation: food in a sieve tube', 'translocation')],
    points: [
      { what: 'What moves', a: 'Water, lost as vapour', b: 'Food made in leaves (sugars, amino acids)' },
      { what: 'Where', a: 'Out through stomata of aerial parts', b: 'Through the sieve tubes of phloem' },
      { what: 'Direction', a: 'Out of the plant into the air', b: 'Up and down inside the plant' },
      { what: 'Energy', a: 'Evaporation, a physical process', b: 'Uses energy (ATP)' },
      { what: 'Use', a: 'Pulls water up; cools the plant', b: 'Feeds roots, fruits, seeds and buds' },
    ],
    remember: 'TranSpiration = Steam out of Stomata. TransLocation = Lunch moved to every part.',
    source: C10_5,
  },
  {
    id: 'photo-geo',
    ask: 'Differentiate between phototropism and geotropism.',
    heads: ['Phototropism', 'Geotropism'],
    idea: ['Growth towards or away from light', 'Growth towards or away from gravity'],
    sides: [draw('Seedling in a box lit from one side', 'phototropism'), draw('A pot kept on its side', 'geotropism')],
    points: [
      { what: 'Stimulus', a: 'Light', b: 'Gravity (pull of the earth)' },
      { what: 'Shoot', a: 'Bends towards light', b: 'Grows upwards, away from the earth' },
      { what: 'Root', a: 'Bends away from light', b: 'Grows downwards, towards the earth' },
      { what: 'Book activity', a: 'Bean seedlings in a box open to a window', b: 'Roots still grow down in a tilted pot' },
    ],
    remember: 'Photo = light (as in photograph). Geo = earth (as in geography).',
    source: C10_6,
  },
  {
    id: 'touch-light',
    ask: 'How is touch-me-not leaf movement different from a shoot bending to light?',
    heads: ['Touch-me-not', 'Shoot to light'],
    idea: ['Quick movement, with no growth', 'Slow movement, caused by growth'],
    sides: [draw('Touch-me-not leaf, before and after a touch', 'touch-me-not'), draw('Shoot bending towards light', 'shoot-light')],
    points: [
      { what: 'Growth', a: 'Not involved', b: 'The movement is caused by growth' },
      { what: 'Speed', a: 'Very quick (seconds)', b: 'Slow (days)' },
      { what: 'Direction', a: 'Not towards the stimulus', b: 'Towards the stimulus (light)' },
      { what: 'How it happens', a: 'Cells swell or shrink by changing water', b: 'Auxin makes shaded-side cells grow longer' },
      { what: 'Stimulus', a: 'Touch', b: 'Light from one side' },
    ],
    remember: 'Touch-me-not: water in or out, so it is fast. Shoot: cells must grow, so it is slow.',
    source: C10_6,
  },
];
