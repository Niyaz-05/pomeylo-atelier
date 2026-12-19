/**
 * Words, labels and parts for the Root lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md (section 7, Root). Items for a teacher: NOTES.md.
 */
import type { Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';
import type { CodePart } from '../../src/engine/three/CodeStage';
import type { RootId } from './root';

export const PAGES: PageInfo[] = [
  { id: 'inside', label: 'Inside a root', short: 'Root', icon: 'layers', title: 'A root in the soil', goal: 'By the end you can name the parts of a young root and their jobs.' },
  { id: 'water', label: 'Water uptake', short: 'Water', icon: 'works', title: 'How water gets in and up', goal: 'By the end you can say what moves water up a plant, by day and by night.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'A root under the microscope', goal: 'By the end you can find xylem and the growing tip on real slides.' },
  { id: 'photos', label: 'Real roots', short: 'Photos', icon: 'parts', title: 'Real roots at work', goal: 'By the end you can say what else roots do for plants.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export type PhotoName = 'hairs' | 'section' | 'centre' | 'tip' | 'caps' | 'fibrous' | 'nodules' | 'potato';
export const SIZES: Record<PhotoName, [number, number]> = {
  hairs: [1600, 1200], section: [1600, 902], centre: [1600, 902], tip: [1600, 902],
  caps: [1200, 1344], fibrous: [1200, 1434], nodules: [1200, 1184], potato: [1200, 1263],
};
const src = (name: PhotoName) => `/img/${name}.webp`;
const photo = (name: PhotoName, at: [number, number], from: string, span: number) => ({ image: src(name), size: SIZES[name], at, from, span });

/** Listed from the soil side inwards, then the tip, then the soil. */
export const PARTS: (CodePart & { id: RootId })[] = [
  { id: 'hair', name: 'Root hair', text: 'A hair-like outgrowth of the outer layer. Root hairs reach between soil grains and take in water and minerals.', real: photo('hairs', [640, 530], 'a young root in soil', 520) },
  { id: 'epidermis', name: 'Epidermis', text: 'The outer protective layer of the root. The root hairs grow out from it.', real: photo('section', [330, 400], 'buttercup root slice', 300) },
  { id: 'cortex', name: 'Cortex', beyond: true, text: 'Many roomy cells between the outer layer and the centre. They can store food. Its inner edge is a tight ring of cells (endodermis).', real: photo('centre', [440, 480], 'buttercup root slice', 520) },
  { id: 'xylem', name: 'Xylem', text: 'It carries water and dissolved minerals up to the stem and leaves.', real: photo('centre', [930, 390], 'buttercup root slice', 600) },
  { id: 'phloem', name: 'Phloem', text: 'It brings food to the root. The root may store some of it.' },
  { id: 'meristem', name: 'Growing region', text: 'Small cells that keep dividing (apical meristem). The root grows longer here, down towards gravity and away from light.', real: photo('tip', [990, 520], 'onion root tip', 560) },
  { id: 'cap', name: 'Root cap', beyond: true, text: 'A thimble of cells over the very tip. It protects the growing region as the root pushes through soil.', real: photo('caps', [495, 1095], 'rooted plant cutting', 360) },
  { id: 'water', name: 'Soil water', text: 'Water with dissolved minerals clings to the soil grains. Roots also take in gases from the soil to breathe (respire).' },
];
export const INSIDE_NOTE = 'A model, not a photo: soil cut open and a wedge cut from the root. Cells are drawn far larger than real.';
export const ROOT_NOTE = 'All parts of a plant respire, roots too. Root cells need air from the spaces in the soil.';

export const WATER_NOTE = 'The same model with moving drops. Speeds and amounts only show the idea; they are not measurements.';

const slide = (id: PhotoName, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: src(id), size: SIZES[id], ...s });
export const SLIDES: Slide[] = [
  slide('section', {
    title: 'Whole slice', mag: '×40', beyond: true, note: 'A young buttercup root sliced across and dyed.',
    about: 'A round slice: a thin outer layer, a wide ring of roomy cells, and the water and food paths in the middle.',
    labels: [
      { id: 'epidermis', name: 'Outer layer', at: [312, 405], text: 'The thin dark edge is the outer layer (epidermis).' },
      { id: 'cortex', name: 'Cortex', beyond: true, at: [480, 590], text: 'A wide ring of roomy, thin-walled cells.' },
      { id: 'xylem', name: 'Xylem', at: [757, 320], text: 'One of four arms of wide water pipes. Together they make a cross shape.' },
      { id: 'between', name: 'Between the arms', at: [862, 318], text: 'Food-carrying tissue (phloem) lies between the xylem arms. Its cells are tiny.' },
    ],
  }),
  slide('centre', {
    title: 'The centre', mag: '×400', note: 'The middle of a buttercup root, sliced across and dyed.',
    about: 'Red, thick-walled tubes of xylem, with small thin-walled cells round them.',
    labels: [
      { id: 'vessel', name: 'Wide xylem tube', at: [932, 432], text: 'A water pipe cut across (a xylem vessel). Dye has turned its thick wall red.' },
      { id: 'narrow', name: 'Narrow xylem tubes', at: [945, 262], text: 'Smaller water pipes at the end of the same arm.' },
      { id: 'small', name: 'Small cells', at: [1130, 330], text: 'Between the xylem arms are small thin-walled cells. Phloem lies among them.' },
      { id: 'grains', name: 'Stored food', at: [165, 465], text: 'Grains of stored food (they look like starch) fill many outer cells.' },
    ],
  }),
  slide('tip', {
    title: 'Growing tip', mag: '×100', note: 'Near the tip of an onion root, cut lengthwise and dyed.',
    about: 'Rows of small box-shaped cells with large nuclei. Some are dividing: this is the apical meristem.',
    labels: [
      { id: 'cell', name: 'Small cell', at: [775, 455], text: 'A small cell in a long row. The rows run along the root.' },
      { id: 'nucleus', name: 'Nucleus', at: [998, 303], text: 'The pink round body. It is large for such a small cell.' },
      { id: 'dividing', name: 'Dividing cell', at: [988, 668], text: 'The pink threads are chromosomes: this cell was dividing.' },
      { id: 'outer', name: 'Outer layer', at: [1415, 610], text: 'The cells along the edge of the root.' },
    ],
  }),
];

export const FIELD: Slide[] = [
  slide('hairs', {
    title: 'Root hairs', mag: '', note: 'A young pumpkin root growing against soil.',
    about: 'The white fuzz is made of thousands of root hairs. They give the root much more surface to take in water.',
    labels: [
      { id: 'hair', name: 'Root hairs', at: [655, 480], text: 'Fine hairs reaching out between the soil grains.' },
      { id: 'root', name: 'Root', at: [720, 745], text: 'The young white root that carries the hairs.' },
      { id: 'side', name: 'Side root', at: [1062, 960], text: 'A branch growing out from the root.' },
      { id: 'soil', name: 'Soil', at: [330, 220], text: 'Dark, damp crumbs of soil. Water clings to them.' },
    ],
  }),
  slide('caps', {
    title: 'Root tips', mag: '', beyond: true, note: 'A cutting of a house plant (Zamioculcas) rooted in water.',
    about: 'New roots grew from the cut stem. Each has a darker tip: the root cap.',
    labels: [
      { id: 'cap', name: 'Root cap', beyond: true, at: [492, 1100], text: 'The brown end of the root, covering the growing region.' },
      { id: 'root', name: 'Young root', at: [560, 960], text: 'The pale root behind the tip.' },
      { id: 'stem', name: 'Stem', at: [660, 160], text: 'The cut stem the new roots grew from.' },
    ],
  }),
  slide('fibrous', {
    title: 'Root bunch', mag: '', beyond: true, note: 'A pulled-up grass-like plant with soil still held by its roots.',
    about: 'Many thin roots of similar size grow from the base: a fibrous root system. Other plants have one main root (tap root).',
    labels: [
      { id: 'roots', name: 'Fibrous roots', beyond: true, at: [700, 880], text: 'Thin roots spreading from the base of the plant.' },
      { id: 'soil', name: 'Held soil', at: [650, 600], text: 'The roots still grip a lump of soil.' },
      { id: 'shoot', name: 'Dry leaves', at: [300, 280], text: 'The part that grew above the ground.' },
    ],
  }),
  slide('nodules', {
    title: 'Nodules', mag: '', note: 'Roots of a clover plant, a legume.',
    about: 'The pale lumps are root nodules. Bacteria called Rhizobium live inside and make nitrogen from air usable.',
    labels: [
      { id: 'nodule', name: 'Root nodule', at: [380, 595], text: 'A small swelling on the root where Rhizobium bacteria live.' },
      { id: 'nodule2', name: 'Another nodule', at: [545, 655], text: 'One root system can carry many nodules.' },
      { id: 'root', name: 'Thin root', at: [405, 780], text: 'An ordinary part of the root, without a swelling.' },
      { id: 'leaf', name: 'Leaf', at: [905, 1095], text: 'A leaf of the same pulled-up plant.' },
    ],
  }),
  slide('potato', {
    title: 'New plants', mag: '', note: 'Sweet potatoes sprouting in crates of soil. The colours of this photo have been filtered.',
    about: 'A sweet potato is a root swollen with stored food. New plants can grow from it (vegetative propagation).',
    labels: [
      { id: 'root', name: 'Sweet potato', at: [140, 425], text: 'A thick root full of stored food.' },
      { id: 'shoot', name: 'New shoots', at: [450, 900], text: 'Young leafy plants growing from the sweet potatoes.' },
      { id: 'soil', name: 'Soil', at: [448, 447], text: 'The roots are bedded in damp soil to sprout.' },
    ],
  }),
];

const ask = (image: PhotoName, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: src(image), size: SIZES[image], note, ...question });
export const QUIZ: Question[] = [
  ask('hairs', 'A young root in soil.', { q: 'What are the fine white threads round this root?', mark: [655, 480], options: ['Root hairs', 'Root nodules', 'Phloem tubes', 'Leaf veins'], answer: 0, why: 'Root hairs are outgrowths of the outer layer. They take in water and minerals.', page: 'inside' }),
  ask('centre', 'The middle of a root, sliced across.', { q: 'Which tissue are these thick red tubes?', mark: [932, 432], view: [300, 60, 1150, 780], options: ['Phloem', 'Epidermis', 'Xylem', 'Meristem'], answer: 2, why: 'Xylem tubes carry water and dissolved minerals up the plant.', page: 'microscope' }),
  ask('section', 'A root slice.', { q: 'Which tissue brings food to the root?', options: ['Xylem', 'Phloem', 'Root hairs', 'Root cap'], answer: 1, why: 'Phloem brings food to roots, which may store it.', page: 'inside' }),
  ask('tip', 'An onion root tip, cut lengthwise.', { q: 'The cells here keep dividing. What is this region called?', mark: [988, 668], options: ['Nodule', 'Cortex', 'Xylem', 'Apical meristem'], answer: 3, why: 'The apical meristem at the tip makes the root longer.', page: 'microscope' }),
  ask('hairs', 'Roots in soil.', { q: 'Root cells actively take in minerals. What happens next?', options: ['Water follows and is pushed up', 'Water leaves the root', 'The root hairs make food', 'The xylem closes'], answer: 0, why: 'Water follows the minerals in, pushing water upward (root pressure).', page: 'water' }),
  ask('fibrous', 'A pulled-up plant.', { q: 'When does root pressure matter more?', options: ['In bright midday sun', 'At night', 'Only in dry soil', 'Only after leaves fall'], answer: 1, why: 'By day, water loss from leaves does most of the pulling. Root pressure matters more at night.', page: 'water' }),
  ask('nodules', 'Roots of a clover plant.', { q: 'What lives inside these pale lumps?', mark: [380, 595], options: ['Yeast', 'Viruses', 'Rhizobium bacteria', 'Algae'], answer: 2, why: 'Rhizobium in legume root nodules makes nitrogen from air usable.', page: 'photos' }),
  ask('caps', 'New roots on a cutting.', { q: 'In soil, which way does a main root grow?', options: ['Towards light', 'Away from gravity', 'Straight up', 'Towards gravity'], answer: 3, why: 'Roots grow towards gravity (geotropism) and away from light.', page: 'inside' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURI(file.replaceAll(' ', '_'))}`;
const credit = (id: PhotoName, what: string, file: string, by: string, licence: string): Credit => ({ id, what: `${what} (resized, some also cropped)`, by: `${by}, Wikimedia Commons`, licence, url: commons(file) });
export const CREDITS: Credit[] = [
  credit('hairs', 'Root hairs of a pumpkin', 'Kürbis (Cucurbita maxima) Haarwurzeln--Josef Schlaghecken.jpg', 'Schlaghecken Josef', 'CC BY-SA 4.0'),
  credit('section', 'Cross-section of a young buttercup root', 'Young Herbaceous Dicot Root Ranunculus (34745654101).jpg', 'Author not stated', 'CC0'),
  credit('centre', 'Centre of a young buttercup root', 'Typical Dicot Root Stele in Young Ranunculus (36006230295).jpg', 'Author not stated', 'CC0'),
  credit('tip', 'Apical meristem in an onion root tip', 'Apical Meristem in Allium Root Tip (34886443100).jpg', 'Author not stated', 'CC0'),
  credit('caps', 'Root caps on a Zamioculcas cutting', 'Root caps.jpg', 'KATHERINE WAGNER-REISS', 'CC BY-SA 4.0'),
  credit('fibrous', 'Fibrous root', 'Fibrous root.jpg', 'NishitKumar.98', 'CC BY-SA 4.0'),
  credit('nodules', 'Clover root nodules', 'Clover root nodules.jpg', 'Bwiltz', 'CC BY-SA 4.0'),
  credit('potato', 'Sprouting sweet potatoes', 'Батат.jpg', 'ZakharLinnik', 'CC BY 4.0'),
];

export const content: LessonContent = { name: 'The Root', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
