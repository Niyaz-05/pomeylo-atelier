/**
 * Words, labels and parts for the Skin lesson, in school language with the book term in brackets.
 * Facts: docs/SYLLABUS.md, section 20 (not confirmed from an official source). Items for a teacher: NOTES.md.
 */
import type { Credit, LessonContent, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'block', label: 'Skin', icon: 'layers', title: 'A block of skin', goal: 'By the end you can name the two layers of skin and what lies in them.' },
  { id: 'heat', label: 'Hot and cold', short: 'Heat', icon: 'works', title: 'Hot, cold and fright', goal: 'By the end you can say how skin changes in heat and cold.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Skin, close up', goal: 'By the end you can spot skin layers and glands in real photos.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

/** A part of the 3D block: which meshes it is made of, where its number floats (mm) and a real photo. */
export interface BlockPart { id: string; name: string; text: string; beyond?: boolean; nodes: string[]; at: [number, number, number]; real?: ModelPart['real'] }
export type BlockViewId = 'layers' | 'inside';

const photo = (name: string, size: [number, number], at: [number, number], span: number, from: string): ModelPart['real'] => ({ image: `/img/${name}.webp`, size, at, span, from });

const LAYERS: BlockPart[] = [
  {
    id: 'epidermis', name: 'Outer layer (epidermis)', nodes: ['stratum-*', 'melanocytes', 'langerhans-cells'], at: [-0.5, -0.07, 2.02],
    real: photo('layers', [1600, 1200], [800, 400], 900, 'thick skin, stained'),
    text: 'The thin top layer. It covers and protects the body. On the right of the block it is thicker, as on the palm.',
  },
  {
    id: 'dermis', name: 'Inner layer (dermis)', nodes: ['papillary-dermis', 'reticular-dermis', 'collagen-bundles'], at: [-0.6, -1.25, 2.02],
    real: photo('layers', [1600, 1200], [600, 980], 800, 'thick skin, stained'),
    text: 'The thicker layer under the epidermis. Sweat glands, hair roots, blood vessels and nerves are here.',
  },
  {
    id: 'fat', name: 'Fat under the skin', beyond: true, nodes: ['subcutaneous-fat', 'fibrous-septa', 'deep-fascia'], at: [-0.9, -3.9, 2.02],
    real: photo('sweat', [1600, 1445], [200, 300], 600, 'fat cells by sweat glands'),
    text: 'A soft layer of fat below the dermis. It cushions the body and slows the loss of heat.',
  },
  {
    id: 'hair', name: 'Hair', beyond: true, nodes: ['hair-shaft'], at: [-1.73, 0.5, -1.25],
    real: photo('oil', [1600, 1200], [891, 354], 700, 'a hair inside the skin'),
    text: 'A hair grows from a root in the skin. At puberty new hair grows, for example in the armpits.',
  },
];

const INSIDE: BlockPart[] = [
  {
    id: 'sweat-gland', name: 'Sweat gland', nodes: ['eccrine-gland', 'apocrine-gland'], at: [1.62, -2.95, 0.4],
    real: photo('sweat', [1600, 1445], [452, 561], 560, 'sweat glands cut across'),
    text: 'A coiled tube that makes sweat. The sweat goes up to a tiny opening on the surface, a pore.',
  },
  {
    id: 'follicle', name: 'Hair root (follicle)', beyond: true, nodes: ['hair-shaft', 'inner-root-sheath', 'hair-follicle', 'hair-bulb', 'hair-papilla'], at: [-1.75, -2.35, 1.0],
    real: photo('oil', [1600, 1200], [1000, 450], 900, 'a hair root, stained'),
    text: 'The pocket in the skin from which a hair grows.',
  },
  {
    id: 'oil-gland', name: 'Oil gland', nodes: ['sebaceous-gland'], at: [-1.75, -0.7, -0.5],
    real: photo('oil', [1600, 1200], [606, 754], 650, 'an oil gland, stained'),
    text: 'It lets oil into the hair root. At puberty skin often gets oily. Oil can clog pores: pimples (acne).',
  },
  {
    id: 'vessels', name: 'Blood vessels', beyond: true, nodes: ['superficial-plexus', 'deep-plexus'], at: [0.2, -2.05, 1.0],
    real: photo('pressure', [1600, 1200], [420, 440], 550, 'vessels cut across'),
    text: 'A net of fine vessels brings blood to the skin. Red: from the heart. Blue: going back.',
  },
  {
    id: 'sensors', name: 'Nerves and touch sensors', beyond: true, at: [2.35, -3.85, -0.75],
    nodes: ['cutaneous-nerve', 'meissner-corpuscle', 'merkel-discs', 'pacinian-corpuscle', 'ruffini-ending', 'free-nerve-endings', 'hair-follicle-plexus'],
    real: photo('pressure', [1600, 1200], [720, 537], 650, 'pressure sensors'),
    text: 'Nerve endings sense touch, heat, cold and pain. Nerves carry the messages away.',
  },
  {
    id: 'muscle', name: 'Tiny hair muscle', beyond: true, nodes: ['arrector-pili'], at: [-1.75, -0.55, -1.3],
    text: 'When this small muscle pulls, the hair stands up and the skin makes a goosebump.',
  },
];

export const VIEWS: { id: BlockViewId; label: string; note: string; parts: BlockPart[] }[] = [
  { id: 'layers', label: 'Layers', note: 'A model of a tiny cut block of skin, about 6 mm wide. Thin skin on the left, thick skin on the right.', parts: LAYERS },
  { id: 'inside', label: 'See through', note: 'The same block made see-through. Some fine parts are drawn thicker than life.', parts: INSIDE },
];

export const ABOUT = 'Skin covers the whole body and protects it. Chickenpox and measles cause rashes on the skin.';

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'layers', title: 'Skin layers', mag: '×100', image: '/img/layers.webp', size: [1600, 1200],
    note: 'Thick skin, sliced and stained. The black arrow is part of the original photo.',
    about: 'The dark pink band on top is the epidermis. The pale tissue below is the dermis. The border between them is wavy.',
    labels: [
      { id: 'dead', name: 'Dead flat cells on top', beyond: true, at: [430, 250], text: 'The very top of the epidermis is made of flat, dead cells that wear away.' },
      { id: 'living', name: 'Living part of the epidermis', beyond: true, at: [1097, 606], text: 'New cells are made here and move up.' },
      { id: 'dermis', name: 'Inner layer (dermis)', at: [571, 1040], text: 'The layer below the epidermis, with fibres and fine blood vessels.' },
      { id: 'touch', name: 'Touch sensor', beyond: true, at: [834, 470], text: 'A small bundle (Meissner corpuscle) that senses light touch. The arrow points to it.' },
    ],
  }),
  slide({
    id: 'oil', title: 'Hair and oil', mag: 'light microscope', image: '/img/oil.webp', size: [1600, 1200],
    note: 'A hair and its oil glands, cut lengthwise and stained.',
    about: 'Oil glands open into the hair root. If oil clogs the opening (pore), infection and a pimple can follow.',
    labels: [
      { id: 'hair', name: 'Hair', at: [891, 354], text: 'The pale rod is the hair itself.' },
      { id: 'oil', name: 'Oil gland', at: [606, 754], text: 'A bunch of cells full of oil, which look pale and foamy.' },
      { id: 'wall', name: 'Wall of the hair root', beyond: true, at: [1234, 570], text: 'Layers of cells that surround the hair.' },
      { id: 'dermis', name: 'Dermis', at: [200, 457], text: 'The fibres of the inner layer, round the hair.' },
    ],
  }),
  slide({
    id: 'sweat', title: 'Sweat glands', mag: 'light microscope', image: '/img/sweat.webp', size: [1600, 1445],
    note: 'Skin of the armpit, stained. Each coiled tube is cut many times.',
    about: 'A sweat gland is one long coiled tube, so a thin slice cuts it again and again.',
    labels: [
      { id: 'small', name: 'Ordinary sweat gland', at: [452, 561], text: 'Small tubes. This kind is found over most of the body.' },
      { id: 'large', name: 'Armpit sweat gland', beyond: true, at: [1256, 652], text: 'Wider tubes (apocrine gland). Found in places such as the armpit. It starts working at puberty.' },
      { id: 'fat', name: 'Fat cells', beyond: true, at: [133, 318], text: 'They look empty: the fat was washed out when the slice was made.' },
      { id: 'band', name: 'Fibres', beyond: true, at: [690, 690], text: 'A band of tough tissue between the two glands.' },
    ],
  }),
  slide({
    id: 'pressure', title: 'Pressure sensors', mag: '×40', image: '/img/pressure.webp', size: [1600, 1200], beyond: true,
    note: 'Deep skin, stained. The ringed ovals look like cut onions.',
    about: 'Deep sensors (Pacinian corpuscles) have many thin layers round a nerve ending. They sense pressure and shaking.',
    labels: [
      { id: 'sensor', name: 'Pressure sensor', beyond: true, at: [720, 537], text: 'Rings of thin layers with a nerve ending in the middle.' },
      { id: 'fat', name: 'Fat cells', beyond: true, at: [457, 206], text: 'The fat layer deep in the skin.' },
      { id: 'gland', name: 'Sweat gland tubes', beyond: true, at: [175, 235], text: 'Dark small rings: a coiled sweat gland cut across.' },
      { id: 'vessel', name: 'Blood vessel', beyond: true, at: [460, 1045], text: 'A tube with a thin wall, cut across.' },
    ],
  }),
];

const q = (question: Question) => question;
const LAYER_PHOTO = { image: '/img/layers.webp', size: [1600, 1200] as [number, number], note: 'Skin, stained. The black arrow is part of the original photo.' };
const OIL_PHOTO = { image: '/img/oil.webp', size: [1600, 1200] as [number, number], note: 'A hair in the skin, stained.' };
const SWEAT_PHOTO = { image: '/img/sweat.webp', size: [1600, 1445] as [number, number], note: 'Sweat glands, stained.' };
export const QUIZ: Question[] = [
  q({ q: 'What is the outer layer of the skin called?', ...LAYER_PHOTO, options: ['Dermis', 'Epidermis', 'Fat layer', 'Pore'], answer: 1, why: 'The epidermis is the outer layer. The dermis lies under it.', page: 'block' }),
  q({ q: 'What is the marked inner layer called?', ...LAYER_PHOTO, mark: [571, 1040], options: ['Epidermis', 'Hair', 'Pimple', 'Dermis'], answer: 3, why: 'The dermis is the inner layer, below the epidermis.', page: 'microscope' }),
  q({ q: 'Which part makes sweat?', ...SWEAT_PHOTO, options: ['A sweat gland', 'A hair', 'An oil gland', 'The fat layer'], answer: 0, why: 'A sweat gland is a coiled tube that makes sweat.', page: 'block' }),
  q({ q: 'How does sweat help on a hot day?', ...SWEAT_PHOTO, options: ['It warms the body', 'It makes hair grow', 'It cools the body as it dries', 'It stops all heat loss'], answer: 2, why: 'As sweat dries (evaporates), it takes heat away from the skin.', page: 'heat' }),
  q({ q: 'At puberty, what often happens to the skin?', ...OIL_PHOTO, options: ['It stops growing hair', 'It often becomes oily', 'It loses its pores', 'It turns into one layer'], answer: 1, why: 'Skin often becomes oily at puberty, and pimples may appear.', page: 'block' }),
  q({ q: 'What can lead to a pimple (acne)?', ...OIL_PHOTO, mark: [606, 754], options: ['Too many nerves', 'Dry hair', 'Cold air', 'Oil clogging a pore'], answer: 3, why: 'Oil can clog pores and lead to infection.', page: 'microscope' }),
  q({ q: 'In a fright, adrenaline acts on the skin. What happens?', ...LAYER_PHOTO, options: ['Less blood flows to the skin', 'More blood flows to the skin', 'The skin loses a layer', 'Pimples appear at once'], answer: 0, why: 'Adrenaline reduces the blood flow to the skin during fright.', page: 'heat' }),
  q({ q: 'Which of these diseases causes a skin rash?', ...LAYER_PHOTO, options: ['A broken bone', 'Tooth decay', 'Chickenpox', 'Short sight'], answer: 2, why: 'Chickenpox and measles cause skin rashes.', page: 'block' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D skin block: a teaching model built in code for the pomeylo skin anatomy lab, with sizes from textbooks such as OpenStax Anatomy and Physiology 2e (skin block only; colours and effects changed)', by: 'pomeylo skin anatomy lab', licence: 'Own work', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/5-introduction' },
  { id: 'layers', what: 'WVSOM Meissner’s corpuscle (resized)', by: 'Wbensmith', licence: 'CC BY 3.0', url: commons('WVSOM_Meissner%27s_corpuslce.JPG') },
  { id: 'oil', what: 'Insertion of sebaceous glands into hair shaft x10 (resized)', by: 'Kilbad', licence: 'Public domain', url: commons('Insertion_of_sebaceous_glands_into_hair_shaft_x10.jpg') },
  { id: 'sweat', what: 'Apocrine et eccrine (bar of words cut off the bottom, resized)', by: 'Le-prof-histo', licence: 'CC BY-SA 4.0', url: commons('Apocrine_et_eccrine.jpg') },
  { id: 'pressure', what: 'WVSOM Pacinian corpuscle (resized)', by: 'Wbensmith', licence: 'CC BY 3.0', url: commons('WVSOM_Pacinian_Corpuscle.JPG') },
];

export const content: LessonContent = { name: 'The Skin', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
