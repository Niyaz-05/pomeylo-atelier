/**
 * Words, labels and parts for the Stem lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md (section 8, Stem; root pressure and transpiration pull from section 7).
 * Items for a teacher: NOTES.md.
 */
import type { Credit, Label, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';
import type { CodePart } from '../../src/engine/three/CodeStage';
import type { Light } from './paths';

export const PAGES: PageInfo[] = [
  { id: 'stem', label: 'Stem', icon: 'layers', title: 'Look inside a stem', goal: 'By the end you can name the two kinds of tubes in a stem.' },
  { id: 'paths', label: 'Paths', icon: 'works', title: 'Water up, food around', goal: 'By the end you can trace the path of water and of food.' },
  { id: 'dye', label: 'Red water', short: 'Test', icon: 'parts', title: 'The red water test', goal: 'By the end you can show which tubes carry water.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real stem tubes', goal: 'By the end you can spot the tubes on real photos.' },
  { id: 'jobs', label: 'More jobs', short: 'Jobs', icon: 'compare', title: 'Bend, climb, grow', goal: 'By the end you can name more things stems do.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export type PhotoName = 'section' | 'bundle' | 'xylem' | 'celery' | 'sieve' | 'tendril' | 'potato';
export const SIZES: Record<PhotoName, [number, number]> = {
  section: [1600, 902], bundle: [1600, 902], xylem: [1600, 902], celery: [1600, 1200], sieve: [1600, 902], tendril: [1030, 1030], potato: [1100, 760],
};
export const image = (name: PhotoName) => `/img/${name}.webp`;
const photo = (name: PhotoName, at: [number, number], from: string, span: number) => ({ image: image(name), size: SIZES[name], at, from, span });

export type PlantId = 'tip' | 'leaf' | 'node' | 'bud' | 'stem' | 'xylem' | 'phloem' | 'root';
export const PLANT_PARTS: (CodePart & { id: PlantId })[] = [
  { id: 'tip', name: 'Shoot tip', text: 'The growing end of the stem. It bends towards light.' },
  { id: 'leaf', name: 'Leaf', text: 'Makes food. The stem carries that food to other parts.' },
  { id: 'node', name: 'Node', text: 'Where a leaf joins the stem. Growing tissue here (intercalary meristem) lengthens the stem.' },
  { id: 'bud', name: 'Bud', text: 'A small young shoot on the stem. Buds can grow, as on a potato.', real: photo('potato', [770, 140], 'potato bud', 330) },
  { id: 'stem', name: 'Stem', text: 'Links roots and leaves. It carries water up and food around.', real: photo('section', [800, 450], 'sunflower stem, sliced', 1180) },
  { id: 'xylem', name: 'Xylem', text: 'Thin tubes that carry water and minerals up from the roots.', real: photo('xylem', [1310, 330], 'pumpkin stem', 620) },
  { id: 'phloem', name: 'Phloem', text: 'Tubes that carry food from the leaves to other parts.', real: photo('sieve', [660, 200], 'pumpkin stem', 640) },
  { id: 'root', name: 'Root', text: 'Takes in water and minerals from the soil.' },
];

export const PATH_PARTS: (CodePart & { id: 'root' | 'xylem' | 'leaf' | 'phloem' | 'tip' })[] = [
  { id: 'tip', name: 'Shoot tip', text: 'The growing end. It needs food brought to it.' },
  { id: 'leaf', name: 'Leaf', text: 'Receives water. Makes food.' },
  { id: 'xylem', name: 'Xylem', text: 'Water tubes: vessels and tracheids joined from root to leaf.' },
  { id: 'phloem', name: 'Phloem', text: 'Food tubes (sieve tubes), helped by companion cells.' },
  { id: 'root', name: 'Root', text: 'Takes in water and minerals. It may store food.' },
];

export type DyeId = 'leaf' | 'xylem' | 'phloem' | 'slice' | 'water';
export const DYE_PARTS: (CodePart & { id: DyeId })[] = [
  { id: 'leaf', name: 'Leaf veins', text: 'The xylem runs on into the veins, so the colour can reach the leaves.' },
  { id: 'xylem', name: 'Xylem', text: 'The water tubes. Red water rises in them.', real: photo('celery', [560, 330], 'celery tubes, stained on a slide', 800) },
  { id: 'phloem', name: 'Phloem', text: 'The food tubes. They do not carry the red water up.' },
  { id: 'slice', name: 'Cut slice', text: 'The stem cut across at the yellow ring. Red dots mark water tubes the colour has reached.' },
  { id: 'water', name: 'Red water', text: 'Water with red colour in it. The cut end of the twig stands in it.' },
];

export type BendId = 'tip' | 'lit' | 'shade';
/** The parts of the bending shoot; the two sides are named after what the light (or gravity) does to them. */
export function bendParts(light: Light): (CodePart & { id: BendId })[] {
  const sided = light === 'left' || light === 'right';
  const first = sided ? { name: 'Lit side', text: 'The side facing the lamp. It grows less.' }
    : light === 'above' ? { name: 'Left side', text: 'Both sides get the same light, so both grow alike.' }
      : { name: 'Upper side', text: 'The side facing up. It grows less here.' };
  const second = sided ? { name: 'Shaded side', text: 'The side away from the lamp. It grows longer, so the rings spread apart.' }
    : light === 'above' ? { name: 'Right side', text: 'Both sides get the same light, so both grow alike.' }
      : { name: 'Lower side', text: 'The side facing down. It grows longer, so the shoot turns upward.' };
  return [
    { id: 'tip', name: 'Shoot tip', text: 'The growing end. A hormone (auxin) is made here.' },
    { id: 'lit', ...first },
    { id: 'shade', ...second },
  ];
}

export const STEM_NOTE = 'A see-through model, not a photo. Tube colours and sizes are chosen so you can see them.';
export const PATH_NOTE = 'A model. Blue beads are water, gold beads are food. Speeds are not real. One leaf is shown sending food.';
export const DYE_NOTE = 'A model of the experiment, not a photo. Time is not to scale.';
export const BEND_NOTE = 'A model, not a real plant. Gold beads stand for the hormone auxin.';
export const WASTE_NOTE = 'Stems also store some wastes, such as resins and gums, mostly in old xylem.';
export const TRY_IT = 'Try it at home: stand a leafy twig or a pale celery stalk in red water, then cut it across later.';

const slide = (id: PhotoName, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: image(id), size: SIZES[id], ...s });
export const SLIDES: Slide[] = [
  slide('section', {
    title: 'Whole stem', mag: '×40', note: 'A young sunflower stem, sliced across and dyed. The bottom of the slice is outside the photo.',
    about: 'Bundles of tubes stand in a ring near the outside. Large cells fill the middle.',
    labels: [
      { id: 'outer', name: 'Outer layer', at: [456, 163], text: 'The thin covering of small cells round the stem.' },
      { id: 'bundle', name: 'One bundle', at: [1222, 366], text: 'Water tubes and food tubes run together in a bundle.' },
      { id: 'xylem', name: 'Xylem', at: [405, 475], text: 'The round openings on the inner side of a bundle: water tubes cut across.' },
      { id: 'phloem', name: 'Phloem', at: [990, 158], text: 'The grey patch of tiny cells: food tubes cut across.' },
      { id: 'middle', name: 'Middle cells', at: [790, 520], text: 'Large thin-walled cells (parenchyma) fill the centre.' },
    ],
  }),
  slide('bundle', {
    title: 'One bundle', mag: '×400', note: 'Part of one bundle in a young sunflower stem, sliced across and dyed.',
    about: 'Xylem and phloem lie side by side, with tough fibres beside the phloem.',
    labels: [
      { id: 'xylem', name: 'Xylem vessel', at: [850, 232], text: 'A wide opening with a thick wall: a water tube cut across.' },
      { id: 'phloem', name: 'Phloem', at: [590, 400], text: 'The patch of small, thin-walled cells carries food.' },
      { id: 'fibres', name: 'Fibres', at: [300, 560], text: 'Packed red cells with tiny centres. Their hard walls give strength.' },
      { id: 'paren', name: 'Large cells', at: [1420, 385], text: 'Thin-walled cells (parenchyma) beside the bundle.' },
    ],
  }),
  slide('xylem', {
    title: 'Water tubes', mag: '×400', note: 'A pumpkin stem cut along its length and dyed.',
    about: 'Water tubes run along the stem. Their walls have patterns of thicker material.',
    labels: [
      { id: 'open', name: 'Inside a tube', at: [1000, 420], text: 'The clear strip is the open inside of a wide tube, cut lengthwise.' },
      { id: 'bands', name: 'Wall bands', beyond: true, at: [1315, 330], text: 'Bands of thick wall, like rungs, help to keep a tube open.' },
      { id: 'pits', name: 'Spotted wall', beyond: true, at: [790, 600], text: 'A tube wall with many small oval spots (pits).' },
    ],
  }),
  slide('celery', {
    title: 'Celery', mag: '20× lens', note: 'Water tubes from a celery stalk, stained with blue and pink dyes on a slide. This is not the red water test.',
    about: 'The walls of these narrow water tubes are wound with bands. Some have pulled out like springs.',
    labels: [
      { id: 'coil', name: 'Loose coil', beyond: true, at: [840, 420], text: 'A wall band pulled out of its tube, like a stretched spring.' },
      { id: 'wound', name: 'Wound tube', beyond: true, at: [560, 330], text: 'Here the coils still sit close together round the tube.' },
      { id: 'bundle', name: 'Tubes side by side', at: [300, 850], text: 'Several water tubes run together along the stalk.' },
    ],
  }),
  slide('sieve', {
    title: 'Food tubes', mag: '×400', note: 'A pumpkin stem cut along its length and dyed.',
    about: 'Food travels through sieve tubes: long cells joined end to end.',
    labels: [
      { id: 'plate', name: 'Sieve plate', at: [655, 77], text: 'The end wall between two cells. It has holes that let food through.' },
      { id: 'tube', name: 'Sieve tube', at: [648, 420], text: 'One long cell of the food-carrying tube.' },
      { id: 'plate2', name: 'Another plate', at: [1135, 840], text: 'A second sieve plate, in another tube, seen at a slant.' },
    ],
  }),
];

export const TENDRIL: Label[] = [
  { id: 'thread', name: 'Thin thread', at: [232, 770], text: 'A tendril: a slender thread that reacts to touch.' },
  { id: 'loop', name: 'Wide loop', at: [312, 445], text: 'The thread curves round in a loop. It is not holding a support here.' },
  { id: 'coil', name: 'Tight coil', at: [575, 660], text: 'Many close turns. Touching tendrils coil round supports.' },
];
export const TENDRIL_NOTE = 'A real passion flower tendril.';
export const TENDRIL_ABOUT = 'Tendrils are sensitive to touch. When one touches a support, it coils round it, which helps the plant to climb.';
export const POTATO: Label[] = [
  { id: 'bud1', name: 'Sprouting bud', at: [772, 140], text: 'A bud growing out. It can grow into a new plant.' },
  { id: 'bud2', name: 'Side bud', at: [118, 265], text: 'Another bud, with a pale growing tip.' },
  { id: 'bud3', name: 'Small bud', at: [235, 290], text: 'A bud just starting to grow from a hollow in the skin.' },
  { id: 'potato', name: 'Potato', at: [590, 430], text: 'The potato we eat is part of a stem, and it carries buds.' },
];
export const POTATO_NOTE = 'A real potato with sprouting buds.';
export const POTATO_ABOUT = 'New plants can grow from buds on a stem such as a potato, without seeds. This is vegetative propagation.';

const ask = (name: PhotoName, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: image(name), size: SIZES[name], note, ...question });
export const QUIZ: Question[] = [
  ask('bundle', 'A young stem, sliced across.', { q: 'Which tubes carry water and minerals up a stem?', mark: [850, 232], options: ['Phloem', 'Xylem', 'Stomata', 'Root hairs'], answer: 1, why: 'Xylem carries water and minerals up from the roots.', page: 'stem' }),
  ask('sieve', 'A stem cut lengthwise.', { q: 'What do tubes with this kind of end wall carry?', mark: [655, 77], view: [280, 0, 740, 420], options: ['Food', 'Only water', 'Only air', 'Only minerals'], answer: 0, why: 'These are sieve tubes of the phloem, which carries food.', page: 'microscope' }),
  ask('section', 'A young stem, sliced across.', { q: 'Which way can food move in the phloem?', options: ['Only upwards', 'Only downwards', 'Both up and down', 'It stays in the leaf'], answer: 2, why: 'Food goes both up and down, to wherever it is needed or stored.', page: 'paths' }),
  ask('xylem', 'Water tubes in a stem.', { q: 'In daytime, what does most of the work of lifting water?', options: ['Food in the phloem', 'Buds on the stem', 'Coiling tendrils', 'Water loss from leaves'], answer: 3, why: 'Leaves lose water to the air, and this pulls water up (transpiration pull).', page: 'paths' }),
  ask('celery', 'Dyed water tubes from celery.', { q: 'A twig stands in red water. Where does the red colour travel up?', options: ['In the phloem', 'In the xylem', 'Evenly through every cell', 'Only on the outside'], answer: 1, why: 'The red water rises in the xylem, the water tubes.', page: 'dye' }),
  ask('tendril', 'A passion flower plant.', { q: 'What does a tendril do when it touches a support?', options: ['Makes seeds', 'Takes in soil water', 'Coils round it', 'Turns into a root'], answer: 2, why: 'Tendrils are sensitive to touch and coil round supports.', page: 'jobs' }),
  ask('potato', 'A potato left for some time.', { q: 'What can grow from the marked bud?', mark: [772, 140], options: ['A new plant', 'A new potato skin only', 'A seed', 'A leaf vein only'], answer: 0, why: 'Buds on a potato can grow into new plants (vegetative propagation).', page: 'jobs' }),
  // A picture of this lesson's own bending model: no usable photograph of a shoot bending to light was found.
  { image: '/img/bend-model.webp', size: [760, 780], note: 'A model, not a real plant. The lamp is on the left.', q: 'A shoot is lit from one side. Why does it bend to the light?', options: ['The lit side grows longer', 'The roots push it over', 'Light pulls on the stem', 'The shaded side grows longer'], answer: 3, why: 'Auxin from the shoot tip makes the shaded side grow longer, so the shoot bends to the light.', page: 'jobs' },
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURI(file.replaceAll(' ', '_'))}`;
const credit = (id: PhotoName, what: string, by: string, licence: string, file: string, change = 'resized'): Credit => ({ id, what: `${what} (${change})`, by: `${by}, Wikimedia Commons`, licence, url: commons(file) });
const BCC = 'Berkshire Community College Bioscience Image Library';
export const CREDITS: Credit[] = [
  credit('section', 'Young sunflower stem, cross-section', BCC, 'CC0', 'Herbaceous Dicot Stem Young Helianthus (34731656652).jpg'),
  credit('bundle', 'Vascular bundle in a young sunflower stem', BCC, 'CC0', 'Herbaceous Dicot Stem Collateral Vascular Bundle in Young Helianthus (36834309183).jpg'),
  credit('xylem', 'Xylem in a pumpkin stem, long section', BCC, 'CC0', 'Herbaceous Dicot Stem Tangential Section Xylem Elements in Cucurbita (35207519270).jpg'),
  credit('celery', 'Helical protoxylem of celery', 'Tmatheus', 'CC BY 4.0', 'Helical Protoxylem of Celery.png'),
  credit('sieve', 'Sieve tubes in a pumpkin stem', BCC, 'CC0', 'Herbaceous Dicot Stem Tangential Section Sieve Tubes in Cucurbita (35207524520).jpg'),
  credit('tendril', 'Spiral tendril of Passiflora caerulea', 'Franz van Duns', 'CC BY-SA 4.0', 'Spiral tendril of Passiflora caerulea.jpg', 're-saved as a web picture'),
  credit('potato', 'Potato with sprouts', 'ZooFari', 'Public domain', 'Potato with sprouts.jpg', 'resized and cropped'),
];

export const content: LessonContent = { name: 'The Stem', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
