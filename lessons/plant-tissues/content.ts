/**
 * Words, labels and parts for the Plant tissues lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md (section 5, Plant tissues). Items for a teacher: NOTES.md.
 */
import type { CompareView, Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';
import type { CodePart } from '../../src/engine/three/CodeStage';

export const PAGES: PageInfo[] = [
  { id: 'stem', label: 'Inside a stem', short: 'Stem', icon: 'layers', title: 'Tissues in a stem', goal: 'By the end you can say where plant tissues sit and what they do.' },
  { id: 'growth', label: 'Growth', short: 'Grow', icon: 'works', title: 'Where plants grow', goal: 'By the end you can say what each dividing tissue does.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real plant tissues', goal: 'By the end you can spot tissues on real photos.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Tell them apart', goal: 'By the end you can tell similar tissues apart.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export type PhotoName = 'meristem' | 'parenchyma' | 'collenchyma' | 'sclerenchyma' | 'epidermis' | 'xylem' | 'phloem' | 'bundle';
/** Every whole photograph is 1600 pixels wide. */
export const SIZE: [number, number] = [1600, 902];
const photo = (name: PhotoName, at: [number, number], from: string, span: number) => ({ image: `/img/${name}.webp`, size: SIZE, at, from, span });

export type StemId = 'epidermis' | 'collenchyma' | 'parenchyma' | 'sclerenchyma' | 'phloem' | 'cambium' | 'xylem';
/** Listed from the outside of the stem inwards, ending with the storage tissue that fills the rest. */
export const STEM_PARTS: (CodePart & { id: StemId })[] = [
  { id: 'epidermis', name: 'Epidermis', text: 'The outer protective layer. In leaves it has pores (stomata).', real: photo('epidermis', [560, 560], 'leaf slice', 620) },
  { id: 'collenchyma', name: 'Collenchyma', text: 'Simple tissue. Bendable support, with pectin in its walls.', real: photo('collenchyma', [760, 420], 'sunflower stem', 600) },
  { id: 'sclerenchyma', name: 'Sclerenchyma', text: 'Simple tissue. Hard strength, with lignin in its walls.', real: photo('sclerenchyma', [970, 310], 'privet leaf', 600) },
  { id: 'phloem', name: 'Phloem', text: 'Complex tissue. It carries food.', real: photo('bundle', [610, 430], 'sunflower stem', 560) },
  { id: 'cambium', name: 'Cambium', beyond: true, text: 'A thin layer of dividing cells: a side (lateral) meristem.' },
  { id: 'xylem', name: 'Xylem', text: 'Complex tissue. It carries water and minerals.', real: photo('bundle', [960, 310], 'sunflower stem', 600) },
  { id: 'parenchyma', name: 'Parenchyma', text: 'Simple tissue. It stores food; green cells can make food.', real: photo('parenchyma', [600, 320], 'buttercup root', 620) },
];

export type TubeId = 'vessel' | 'tracheid' | 'fibre' | 'xparen' | 'sieve' | 'companion' | 'pparen';
export const TUBE_PARTS: (CodePart & { id: TubeId })[] = [
  { id: 'vessel', name: 'Vessel', text: 'Xylem. A wide water pipe made of cells joined end to end.', real: photo('xylem', [930, 430], 'pumpkin stem', 640) },
  { id: 'tracheid', name: 'Tracheid', text: 'Xylem. A narrow water tube with pointed ends.' },
  { id: 'fibre', name: 'Xylem fibre', text: 'Xylem. A thin, thick-walled cell that gives strength.' },
  { id: 'xparen', name: 'Xylem parenchyma', text: 'The only living part of xylem. It can store food.' },
  { id: 'sieve', name: 'Sieve tube', text: 'Phloem. Cells end to end; food passes through holes in the end walls.', real: photo('phloem', [660, 290], 'pumpkin stem', 560) },
  { id: 'companion', name: 'Companion cell', text: 'Phloem. A narrow cell beside the sieve tube that helps it.' },
  { id: 'pparen', name: 'Phloem parenchyma', text: 'Phloem. Ordinary living cells beside the tubes.' },
];

export const STEM_NOTE = 'A model of a young stem cut open, not a photo. Colours show the tissues.';
export const TUBE_NOTE = 'A model of tubes cut open, not a photo. Sizes are not to scale.';
export const TISSUE_NOTE = 'A tissue is a group of similar cells working together. A simple tissue has one kind of cell; a complex tissue has several.';

export type MeristemId = 'apical' | 'lateral' | 'intercalary';
export const MERISTEMS: (CodePart & { id: MeristemId })[] = [
  { id: 'apical', name: 'Tip (apical)', text: 'At the tips of shoots and roots. It makes them longer.', real: photo('meristem', [985, 520], 'onion root tip', 560) },
  { id: 'lateral', name: 'Side (lateral)', text: 'Along the sides. It makes the plant thicker.' },
  { id: 'intercalary', name: 'Node (intercalary)', text: 'At nodes and leaf bases. It adds length there.' },
];
export const GROWTH_NOTE = 'A model, not a real plant. Not every plant has all three growing tissues.';
export const MERISTEM_NOTE = 'Dividing tissue is meristematic: small cells with thin walls. Mature tissue, with a set job, is permanent.';

const slide = (id: PhotoName, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: `/img/${id}.webp`, size: SIZE, ...s });
export const SLIDES: Slide[] = [
  slide('meristem', {
    title: 'Meristem', mag: '×100', note: 'Near the tip of an onion root, cut lengthwise and dyed.',
    about: 'Rows of small, thin-walled cells with large nuclei. Some are dividing.',
    labels: [
      { id: 'cell', name: 'Small cell', at: [790, 398], text: 'A small box-like cell. Meristem cells are small.' },
      { id: 'nucleus', name: 'Nucleus', at: [996, 357], text: 'The pink round body. It is large for such a small cell.' },
      { id: 'dividing', name: 'Dividing cell', at: [986, 668], text: 'The pink threads are chromosomes: this cell was dividing.' },
      { id: 'wall', name: 'Thin wall', at: [787, 549], text: 'The fine lines between cells are thin walls.' },
    ],
  }),
  slide('parenchyma', {
    title: 'Parenchyma', mag: '×400', note: 'A slice across a buttercup root, dyed.',
    about: 'Large cells with thin walls. Many hold stored grains.',
    labels: [
      { id: 'cell', name: 'One cell', at: [1270, 590], text: 'A roomy cell with a thin wall.' },
      { id: 'grains', name: 'Stored grains', at: [600, 190], text: 'The round grains are stored food (they look like starch).' },
      { id: 'wall', name: 'Thin wall', at: [1050, 300], text: 'The wall between neighbouring cells is thin.' },
    ],
  }),
  slide('collenchyma', {
    title: 'Collenchyma', mag: '×400', note: 'The outer part of a sunflower stem, sliced across and dyed.',
    about: 'Under the outer layer, cells have thickened walls, most of all at the corners.',
    labels: [
      { id: 'epidermis', name: 'Epidermis', at: [757, 220], text: 'The single outer row of cells: the protective layer.' },
      { id: 'corner', name: 'Thick corner', at: [517, 451], text: 'Extra wall material, with pectin, thickens the corners where cells meet.' },
      { id: 'cell', name: 'Inside of a cell', at: [1062, 722], text: 'The pale space inside one cell.' },
    ],
  }),
  slide('sclerenchyma', {
    title: 'Sclerenchyma', mag: '×400', note: 'A slice through the middle rib of a privet leaf, dyed.',
    about: 'The brown cells have walls so thick that little space is left inside.',
    labels: [
      { id: 'scler', name: 'Sclerenchyma', at: [806, 236], text: 'A cluster of cells with very thick, hard walls (lignin).' },
      { id: 'space', name: 'Tiny inside space', at: [1352, 377], text: 'The small pale centre is all that is left inside this cell.' },
      { id: 'paren', name: 'Parenchyma', at: [212, 390], text: 'A larger cell. The small green bodies inside are chloroplasts.' },
      { id: 'xylem', name: 'Xylem', at: [905, 765], text: 'Rows of water-carrying cells with firm walls.' },
    ],
  }),
  slide('epidermis', {
    title: 'Epidermis', mag: '×400', note: 'A leaf sliced across and dyed. The lower surface is at the bottom.',
    about: 'One layer of closely fitted cells covers the leaf, with pores in it.',
    labels: [
      { id: 'cell', name: 'Epidermis cell', at: [368, 580], text: 'One cell of the outer protective layer.' },
      { id: 'stoma', name: 'Stoma', at: [556, 598], text: 'A pore in the layer. The small dark cells guard it.' },
      { id: 'cuticle', name: 'Waxy coat', beyond: true, at: [1292, 636], text: 'The pink outer edge includes a waxy coat (cuticle) that slows water loss.' },
      { id: 'paren', name: 'Parenchyma', at: [1305, 405], text: 'Loosely packed inner cells of the leaf, with air spaces between them.' },
    ],
  }),
  slide('xylem', {
    title: 'Xylem', mag: '×400', note: 'A pumpkin stem cut lengthwise and dyed.',
    about: 'Long water pipes, with rings and spirals in their walls.',
    labels: [
      { id: 'vessel', name: 'Vessel', at: [738, 400], text: 'A long, wide tube that carries water and minerals.' },
      { id: 'spiral', name: 'Wall bands', beyond: true, at: [938, 520], text: 'Bands of thick wall help to keep the tube open.' },
      { id: 'rings', name: 'Rings', beyond: true, at: [1262, 448], text: 'In this narrow tube the thick bands look like rings.' },
      { id: 'paren', name: 'Parenchyma', at: [130, 468], text: 'Box-like cells beside the tubes, with stored grains.' },
    ],
  }),
  slide('phloem', {
    title: 'Phloem', mag: '×400', note: 'A pumpkin stem cut lengthwise and dyed.',
    about: 'Food travels through long cells joined end to end.',
    labels: [
      { id: 'plate', name: 'Sieve plate', at: [655, 77], text: 'The end wall between two cells. It has holes that let food through.' },
      { id: 'tube', name: 'Sieve tube', at: [648, 420], text: 'One long cell of the food-carrying tube.' },
      { id: 'plate2', name: 'Another plate', at: [1135, 840], text: 'A second sieve plate, in another tube, seen at a slant.' },
    ],
  }),
  slide('bundle', {
    title: 'Bundle', mag: '×400', note: 'Part of one bundle of tubes in a young sunflower stem, sliced across and dyed.',
    about: 'Xylem and phloem lie side by side, with tough fibres next to the phloem.',
    labels: [
      { id: 'scler', name: 'Sclerenchyma', at: [300, 560], text: 'The packed red cells with tiny centres are tough fibres.' },
      { id: 'phloem', name: 'Phloem', at: [600, 420], text: 'The patch of small, thin-walled cells carries food.' },
      { id: 'xylem', name: 'Xylem vessel', at: [850, 232], text: 'A wide opening with a thick wall: a water pipe cut across.' },
      { id: 'paren', name: 'Parenchyma', at: [1420, 385], text: 'Large thin-walled cells beside the bundle.' },
    ],
  }),
];

const cut = (name: string, id: PhotoName, side: number, marks: [string, number, number][]) =>
  ({ name, image: `/img/c-${id}.webp`, size: [side, side] as [number, number], marks: marks.map(([n, x, y]) => ({ name: n, at: [x, y] as [number, number] })) });
export const COMPARE: CompareView[] = [
  {
    id: 'dividing', title: 'Dividing', heads: ['Meristematic', 'Permanent'],
    left: cut('Meristem: root tip', 'meristem', 660, [['Nucleus', 376, 157], ['Dividing', 366, 468]]),
    right: cut('Parenchyma: root', 'parenchyma', 660, [['Grains', 218, 130], ['Thin wall', 500, 520]]),
    note: 'Two real photos at different magnifications.',
    rows: [
      { what: 'Cell division', a: 'Cells keep dividing', b: 'Mature; usually no longer dividing' },
      { what: 'Cells here', a: 'Small, thin walls', b: 'Larger, with a set job' },
      { what: 'Job', a: 'Growth', b: 'Such as storing or support' },
    ],
  },
  {
    id: 'support', title: 'Support', heads: ['Collenchyma', 'Sclerenchyma'],
    left: cut('Collenchyma', 'collenchyma', 700, [['Thick corner', 137, 281]]),
    right: cut('Sclerenchyma', 'sclerenchyma', 760, [['Thick wall', 386, 196]]),
    note: 'Slices of two different plants. Dyes set the colours.',
    rows: [
      { what: 'Support', a: 'Bendable', b: 'Hard' },
      { what: 'In the wall', a: 'Pectin', b: 'Lignin' },
      { what: 'In the photo', a: 'Thick corners', b: 'Very thick all round' },
      { what: 'When mature', a: 'Living', b: 'Dead', beyond: true },
    ],
  },
  {
    id: 'carry', title: 'Transport', heads: ['Xylem', 'Phloem'],
    left: cut('Xylem', 'xylem', 820, [['Vessel', 418, 360]]),
    right: cut('Phloem', 'phloem', 820, [['Sieve plate', 355, 77]]),
    note: 'Pumpkin stem cut lengthwise, dyed.',
    rows: [
      { what: 'Carries', a: 'Water and minerals', b: 'Food' },
      { what: 'Tubes', a: 'Vessels, tracheids', b: 'Sieve tubes' },
      { what: 'Also has', a: 'Fibres, parenchyma', b: 'Companion cells, parenchyma' },
    ],
  },
];

const ask = (image: PhotoName, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: `/img/${image}.webp`, size: SIZE, note, ...question });
export const QUIZ: Question[] = [
  ask('meristem', 'Onion root.', { q: 'The cells here are dividing. Which tissue is this?', mark: [986, 668], options: ['Meristem', 'Sclerenchyma', 'Xylem', 'Phloem'], answer: 0, why: 'Dividing tissue is called meristematic tissue.', page: 'growth' }),
  ask('sclerenchyma', 'A leaf slice.', { q: 'Which tissue has these hard walls with lignin?', mark: [806, 236], options: ['Parenchyma', 'Collenchyma', 'Sclerenchyma', 'Epidermis'], answer: 2, why: 'Sclerenchyma gives hard strength, with lignin.', page: 'compare' }),
  ask('parenchyma', 'A root slice.', { q: 'What are the marked grains in these cells?', mark: [600, 190], options: ['Drops of water', 'Stored food', 'Hard wall pieces', 'Air bubbles'], answer: 1, why: 'Parenchyma stores food.', page: 'microscope' }),
  ask('phloem', 'A stem cut lengthwise.', { q: 'What do tubes with this kind of end wall carry?', mark: [655, 77], view: [280, 0, 740, 420], options: ['Only air', 'Only water', 'Only minerals', 'Food'], answer: 3, why: 'These are sieve tubes of the phloem, which carries food.', page: 'microscope' }),
  ask('xylem', 'Xylem in a stem.', { q: 'Which part of xylem is alive?', options: ['Vessel', 'Xylem parenchyma', 'Tracheid', 'Xylem fibre'], answer: 1, why: 'Parenchyma is the only living part of xylem.', page: 'stem' }),
  ask('collenchyma', 'The outer part of a stem.', { q: 'Which tissue gives bendable support?', mark: [517, 451], options: ['Collenchyma', 'Sclerenchyma', 'Xylem', 'Meristem'], answer: 0, why: 'Collenchyma has pectin in its walls and can bend.', page: 'compare' }),
  ask('epidermis', 'A leaf slice.', { q: 'The marked pore (stoma) is in which layer?', mark: [556, 598], options: ['Phloem', 'Meristem', 'Xylem', 'Epidermis'], answer: 3, why: 'The epidermis is the outer layer; in leaves it has stomata.', page: 'stem' }),
  ask('bundle', 'A young stem, sliced across.', { q: 'Which dividing tissue makes a stem thicker?', options: ['Apical (tip)', 'Intercalary (node)', 'Lateral (side)', 'None of them'], answer: 2, why: 'Side (lateral) meristems thicken the plant.', page: 'growth' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURI(file.replaceAll(' ', '_'))}`;
const credit = (id: PhotoName, what: string, file: string): Credit => ({ id, what: `${what} (resized, some also cropped)`, by: 'Author not stated, Wikimedia Commons', licence: 'CC0', url: commons(file) });
export const CREDITS: Credit[] = [
  credit('meristem', 'Apical meristem in an onion root tip', 'Apical Meristem in Allium Root Tip (34886443100).jpg'),
  credit('parenchyma', 'Cortex parenchyma in a buttercup', 'Cortex Parenchyma in Herbaceous Dicot Ranunculus (34758991731).jpg'),
  credit('collenchyma', 'Collenchyma in a sunflower stem', 'Herbaceous Dicot Stem Collenchyma in Hypodermis of Older Helianthus (35479360870).jpg'),
  credit('sclerenchyma', 'Sclerenchyma in a privet midrib', 'Angiosperm Morphology Midrib Sclerenchyma in Ligustrum (36198196584).jpg'),
  credit('epidermis', 'Stomata in the lower epidermis of a leaf', 'Stomata in lower epidermis of mesophyte leaf (34634953011).jpg'),
  credit('xylem', 'Xylem vessels in a pumpkin stem', 'Herbaceous Dicot Stem Xylem Vessels Cucurbita (35463815631).jpg'),
  credit('phloem', 'Sieve tubes in a pumpkin stem', 'Herbaceous Dicot Stem Tangential Section Sieve Tubes in Cucurbita (35207524520).jpg'),
  credit('bundle', 'Vascular bundle in a young sunflower stem', 'Herbaceous Dicot Stem Collateral Vascular Bundle in Young Helianthus (36834309183).jpg'),
];

export const content: LessonContent = { name: 'Plant Tissues', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
