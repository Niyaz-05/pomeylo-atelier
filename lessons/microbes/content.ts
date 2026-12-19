/**
 * Words, labels and pictures for the Microbes lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md, section 3. Items for a teacher: NOTES.md.
 */
import type { CompareView, Credit, Label, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import type { CodePart } from '../../src/engine/three/CodeStage';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'microbes', label: 'Microbes', short: 'Meet', icon: 'parts', title: 'Meet the microbes', goal: 'By the end you can name the main groups of microbes.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real microbes', goal: 'By the end you can know microbes on real photos.' },
  { id: 'rise', label: 'Dough', icon: 'works', title: 'Why dough rises', goal: 'By the end you can say what yeast does to dough.' },
  { id: 'work', label: 'At work', short: 'Work', icon: 'layers', title: 'Friends and germs', goal: 'By the end you can say how microbes help and harm.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Tell them apart', goal: 'By the end you can tell yeast, mould, bacteria and viruses apart.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const SIZE = {
  lactobacillus: [1200, 1215], yeast: [1200, 1200], rhizopus: [1100, 1058], paramecium: [1500, 860], spirogyra: [1500, 860], virus: [888, 535],
  curd: [1500, 1000], dough: [1500, 1098], bread: [1500, 1125], nodules: [1200, 1103],
} as const satisfies Record<string, readonly [number, number]>;
export type Photo = keyof typeof SIZE;
export const image = (name: Photo) => ({ image: `/img/${name}.webp`, size: [...SIZE[name]] as [number, number] });
const real = (name: Photo, at: [number, number], from: string, span: number) => ({ ...image(name), at, from, span });

/* ---------- the six microbes of the first page, in the order of their numbers ---------- */
export const MICROBES: CodePart[] = [
  { id: 'bacteria', name: 'Bacteria', text: 'Tiny living things made of one cell. Some are rod-shaped, like these. One kind, Lactobacillus, turns milk into curd.', real: real('lactobacillus', [1062, 445], 'Gram-stained, from yogurt', 300) },
  { id: 'yeast', name: 'Yeast (a fungus)', text: 'A fungus made of only one cell (unicellular). The small knob is a new cell growing out of it.', real: real('yeast', [790, 540], 'living yeast', 520) },
  { id: 'mould', name: 'Bread mould (a fungus)', text: 'A fungus made of many cells (multicellular). It grows as fine threads, some ending in round spore cases.', real: real('rhizopus', [330, 500], 'Rhizopus mould', 760) },
  { id: 'protozoa', name: 'Protozoa', text: 'One-celled microbes. This one is Paramecium, which lives in water.', real: real('paramecium', [560, 505], 'Paramecium', 700) },
  { id: 'algae', name: 'Algae', text: 'Some algae are microbes. They are green and release oxygen. This one, Spirogyra, is a chain of cells.', real: real('spirogyra', [850, 330], 'Spirogyra', 620) },
  { id: 'virus', name: 'Virus', text: 'Not made of a cell (acellular). A virus multiplies only inside a living cell. This one attacks tobacco plants.', real: real('virus', [330, 330], 'electron microscope', 520) },
];
export const MODEL_NOTE = 'Models, not photos, and not to scale: a real virus is far smaller than the others.';
export const ABOUT = {
  what: 'Living things too small to see with the naked eye are called microorganisms (microbes).',
  where: 'They live in water, soil, air and food, and inside bodies. Some live in very hot or very cold places.',
  groups: 'The main groups studied are bacteria, fungi, protozoa and some algae. Viruses are different: they have no cell.',
};

/* ---------- microscope ---------- */
const slide = (id: Photo, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, ...image(id), ...s });
export const SLIDES: Slide[] = [
  slide('lactobacillus', {
    title: 'Curd bacteria', mag: 'light view', note: 'Lactobacillus from yogurt, coloured purple with a dye (Gram stain).',
    about: 'Each thin purple rod is one bacterium. Bacteria like these turn milk into curd.',
    labels: [
      { id: 'rod', name: 'One bacterium', at: [1066, 492], text: 'A single rod-shaped cell.' },
      { id: 'another', name: 'Another rod', at: [372, 752], text: 'Each rod is a whole living thing.' },
      { id: 'clump', name: 'Stained clump', at: [553, 1026], text: 'A little cluster that took up the dye. Single cells are hard to make out inside it.' },
    ],
  }),
  slide('yeast', {
    title: 'Yeast', mag: '100× oil lens', note: 'Living yeast (Saccharomyces cerevisiae). The microscope method (DIC) makes cells look raised.',
    about: 'Yeast is a fungus made of one cell.',
    labels: [
      { id: 'cell', name: 'One yeast cell', at: [352, 722], text: 'One cell is the whole living thing (unicellular).' },
      { id: 'mother', name: 'Parent cell', at: [855, 612], text: 'A larger cell with a small one growing from it.' },
      { id: 'bud', name: 'Bud', at: [755, 470], text: 'A small new cell growing out of the parent.' },
    ],
  }),
  slide('rhizopus', {
    title: 'Bread mould', mag: 'light view', note: 'Rhizopus, a bread mould, seen through the eyepiece.',
    about: 'A mould is a fungus made of many cells. It grows as a web of threads.',
    labels: [
      { id: 'spores', name: 'Spore case', at: [127, 552], text: 'The round head holds spores, which can grow into new mould.' },
      { id: 'stalk', name: 'Stalk', at: [455, 428], text: 'A long thread that holds up the spore case.' },
      { id: 'threads', name: 'Branching threads', at: [660, 748], text: 'The threads spread over the food.' },
    ],
  }),
  slide('paramecium', {
    title: 'Paramecium', mag: 'light view', note: 'Paramecium, a protozoan, in a drop of water. The bright edges come from the microscope method.',
    about: 'One cell that does all the jobs of life. The green-yellow chain beside it is not part of it.', scale: { px: 350, text: '0.1 mm' },
    labels: [
      { id: 'cell', name: 'One whole cell', at: [330, 620], text: 'The slipper-shaped body is a single cell.' },
      { id: 'inside', name: 'Inside the cell', at: [490, 552], text: 'Many small grains and bubbles lie in the cytoplasm.' },
      { id: 'cilia', name: 'Tiny hairs', beyond: true, at: [704, 561], text: 'Fine hairs round the edge (cilia). Paramecium beats them to move.' },
    ],
  }),
  slide('spirogyra', {
    title: 'Spirogyra', mag: 'light view', note: 'Spirogyra, a green alga found in ponds.', scale: { px: 177, text: '0.1 mm' },
    about: 'Cells joined end to end make long green threads.',
    labels: [
      { id: 'thread', name: 'One thread', at: [1268, 500], text: 'A chain of cells joined end to end.' },
      { id: 'wall', name: 'Wall between cells', at: [945, 307], text: 'The line across the thread separates one cell from the next.' },
      { id: 'green', name: 'Green parts', at: [265, 640], text: 'Green dots and strands of the chloroplasts, which make food using light and release oxygen.' },
    ],
  }),
  slide('virus', {
    title: 'A virus', mag: 'electron view', note: 'Tobacco mosaic virus, which attacks plants. Black and white, as electron photos are.', scale: { px: 155, text: '100 nm (a ten-thousandth of a millimetre)' },
    about: 'Each rod is one virus particle. It has no cell structure.',
    labels: [
      { id: 'particle', name: 'One virus particle', at: [207, 335], text: 'A stiff rod. There is no nucleus, cytoplasm or cell membrane (acellular).' },
      { id: 'second', name: 'Another particle', at: [690, 305], text: 'To multiply, a virus must be inside a living cell.' },
    ],
  }),
];

/* ---------- microbes at work ---------- */
export interface Job { id: Photo; tab: string; title: string; who: string; note: string; alt: string; labels: Label[] }
export const JOBS: Job[] = [
  {
    id: 'curd', tab: 'Curd', title: 'Milk to curd', who: 'Lactobacillus, a bacterium, makes lactic acid. This turns milk into curd.',
    note: 'Curd in an earthen pot.', alt: 'A clay pot full of white curd',
    labels: [{ id: 'curd', name: 'Curd', at: [775, 330], text: 'Milk that has set. The bacteria that did it are far too small to see.' }],
  },
  {
    id: 'dough', tab: 'Dough', title: 'Rising dough', who: 'Yeast, a fungus, gives out carbon dioxide and a little alcohol (fermentation). The gas makes dough rise.',
    note: 'Risen bread dough, with dried fruit in it.', alt: 'A glass bowl with risen dough heaped above the rim',
    labels: [
      { id: 'dome', name: 'Risen top', at: [660, 340], text: 'The dough has swelled above the rim of the bowl.' },
      { id: 'side', name: 'Dough in the bowl', at: [640, 800], text: 'Seen through the glass.' },
    ],
  },
  {
    id: 'nodules', tab: 'Roots', title: 'Root nodules', who: 'Rhizobium bacteria live in root nodules of legume plants. They make nitrogen from the air usable.',
    note: 'Roots of a clover, a legume plant.', alt: 'Clover roots with small round pale swellings',
    labels: [
      { id: 'nodule', name: 'Root nodule', at: [385, 595], text: 'A small round swelling. Rhizobium bacteria live inside it.' },
      { id: 'root', name: 'Root', at: [407, 747], text: 'The thin root that carries the nodules.' },
    ],
  },
  {
    id: 'bread', tab: 'Mould', title: 'Mould and decay', who: 'Some fungi and bacteria break down dead matter into manure (decomposition). Moulds also spoil our food.',
    note: 'A mould growing on an old loaf. Its kind was not recorded.', alt: 'A loaf of bread covered in grey-green and white mould',
    labels: [
      { id: 'patch', name: 'Grey-green mould', at: [640, 415], text: 'A fungus feeding on the bread. Do not eat or sniff mouldy food.' },
      { id: 'fluff', name: 'White fluff', at: [660, 165], text: 'A mass of very fine mould threads.' },
    ],
  },
  {
    id: 'spirogyra', tab: 'Gases', title: 'Gases from microbes', who: 'Tiny algae (microalgae) release much of Earth’s oxygen. Some bacteria make biogas: mainly methane, with carbon dioxide.',
    note: 'Spirogyra, a green alga, under a microscope.', alt: 'Green threads of Spirogyra under a microscope',
    labels: [{ id: 'green', name: 'Green alga', at: [265, 640], text: 'It uses light to make food, and releases oxygen.' }],
  },
];
export const HARM: { head: string; text: string }[] = [
  { head: 'Germs', text: 'Microbes that cause disease are pathogens.' },
  { head: 'Spread', text: 'Through air, water, food, or insects that carry them (vectors). A disease that can pass on is communicable.' },
  { head: 'Defence', text: 'A vaccine builds protection beforehand (immunity). Antibiotics act on bacteria, not viruses; misuse makes bacteria resist them.' },
];

/* ---------- compare ---------- */
const side = (name: string, id: Photo) => ({ name, ...image(id) });
export const COMPARE: CompareView[] = [
  {
    id: 'one-many', title: 'Two fungi', heads: ['Yeast', 'Bread mould'],
    left: side('Yeast', 'yeast'), right: side('Bread mould', 'rhizopus'),
    note: 'Two real photos at different magnifications.',
    rows: [
      { what: 'Group', a: 'Fungus', b: 'Fungus' },
      { what: 'Cells', a: 'One (unicellular)', b: 'Many (multicellular)' },
      { what: 'Looks like', a: 'Separate oval cells', b: 'Branching threads' },
      { what: 'Seen here', a: 'Buds on parent cells', b: 'A spore case on a stalk' },
    ],
  },
  {
    id: 'bacteria-virus', title: 'Bacteria or virus', heads: ['Bacteria', 'Virus'],
    left: side('Bacteria (Lactobacillus)', 'lactobacillus'), right: side('Virus (tobacco mosaic)', 'virus'),
    note: 'Very different scales: the virus needs an electron microscope.',
    rows: [
      { what: 'Cell structure', a: 'One cell', b: 'None (acellular)' },
      { what: 'Multiplying', a: 'Curd bacteria multiply in milk', b: 'Only inside a living cell' },
      { what: 'Antibiotics', a: 'Act on bacteria', b: 'Do not act on viruses' },
    ],
  },
];

/* ---------- quiz ---------- */
const ask = (id: Photo, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ ...image(id), note, ...question });
export const QUIZ: Question[] = [
  ask('yeast', 'Living cells under a microscope.', { q: 'These are yeast cells. Which group does yeast belong to?', options: ['Fungi', 'Bacteria', 'Protozoa', 'Viruses'], answer: 0, why: 'Yeast is a fungus made of one cell.', page: 'microbes' }),
  ask('rhizopus', 'Bread mould.', { q: 'How is bread mould different from yeast?', options: ['It has no cells', 'It is a bacterium', 'It is made of many cells', 'It is an animal'], answer: 2, why: 'Bread mould is a many-celled (multicellular) fungus.', page: 'compare' }),
  ask('dough', 'Bread dough.', { q: 'Which gas from yeast makes this dough rise?', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], answer: 1, why: 'Yeast gives out carbon dioxide, and the bubbles swell the dough.', page: 'rise' }),
  ask('curd', 'Curd.', { q: 'Which microbe turns milk into curd?', options: ['Rhizobium', 'Paramecium', 'Spirogyra', 'Lactobacillus'], answer: 3, why: 'Lactobacillus makes lactic acid, which turns milk into curd.', page: 'work' }),
  ask('nodules', 'Roots of a clover plant.', { q: 'What do the bacteria in the marked swelling do?', mark: [385, 595], options: ['Make nitrogen from air usable', 'Make dough rise', 'Cause curd to form', 'Release most of our oxygen'], answer: 0, why: 'Rhizobium in root nodules makes nitrogen from the air usable.', page: 'work' }),
  ask('virus', 'Electron microscope.', { q: 'What is true about these virus particles?', options: ['Each is one cell', 'Antibiotics kill them', 'They are tiny fungi', 'They multiply only inside living cells'], answer: 3, why: 'Viruses have no cell structure and multiply only inside a living cell.', page: 'compare' }),
  ask('lactobacillus', 'Bacteria, stained purple.', { q: 'Antibiotics act on which of these?', options: ['Viruses', 'Bacteria', 'Both equally', 'Neither'], answer: 1, why: 'Antibiotics act on bacteria, not on viruses.', page: 'work' }),
  ask('bread', 'An old loaf.', { q: 'Some fungi and bacteria break down dead matter into manure. What is this called?', options: ['Photosynthesis', 'Immunity', 'Decomposition', 'Vaccination'], answer: 2, why: 'Breaking down dead matter is decomposition.', page: 'work' }),
];

/* ---------- credits ---------- */
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
export const CREDITS: Credit[] = [
  { id: 'lactobacillus', what: 'Lactobacillus delbrueckii subsp. bulgaricus in yogurt (cropped, resized)', by: 'Bondarev.gal', licence: 'CC BY 4.0', url: commons('Lactobacillus delbrueckii subsp. bulgaricus in yogurt.jpg') },
  { id: 'yeast', what: 'S cerevisiae under DIC microscopy (resized)', by: 'Masur', licence: 'Public domain', url: commons('S cerevisiae under DIC microscopy.jpg') },
  { id: 'rhizopus', what: 'Sporangium and sporangiophore of Rhizopus, 400× (cropped, resized)', by: 'Arpitoon', licence: 'CC0', url: commons('Sporangium and sporangiophore of Rhizopus – 400x.jpg') },
  { id: 'paramecium', what: 'Paramecium caudatum, native preparation (cropped, resized)', by: 'Doc. RNDr. Josef Reischig, CSc.', licence: 'CC BY-SA 3.0', url: commons('Paramecium caudatum (248 06) Native preparation.jpg') },
  { id: 'spirogyra', what: 'Spirogyra, native preparation (cropped, resized)', by: 'Doc. RNDr. Josef Reischig, CSc.', licence: 'CC BY-SA 3.0', url: commons('Spirogyra (248 00) Native preparation.jpg') },
  { id: 'virus', what: 'Tobacco mosaic virus, electron microscope (cropped)', by: 'The International Committee on Taxonomy of Viruses', licence: 'CC BY-SA 4.0', url: commons('TMV under TEM.png') },
  { id: 'curd', what: 'Curd in a traditional Manipuri earthen pot (resized)', by: 'Goumisao', licence: 'CC BY-SA 4.0', url: commons('Curd in a traditional Manipuri earthen pot.JPG') },
  { id: 'dough', what: 'Craisin bread dough (resized)', by: 'Ruth Hartnup', licence: 'CC BY 2.0', url: commons('Craisin bread dough.jpg') },
  { id: 'bread', what: 'Mouldy bread (resized)', by: 'Matt Wharton', licence: 'CC BY-SA 2.0', url: commons('Mouldy bread.jpg') },
  { id: 'nodules', what: 'Clover root nodules (cropped, resized)', by: 'Bwiltz', licence: 'CC BY-SA 4.0', url: commons('Clover root nodules.jpg') },
];

export const content: LessonContent = { name: 'Microbes', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
