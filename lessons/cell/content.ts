/**
 * Words, labels and parts for the Cell lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md (Class 8 ch 2, Class 9 ch 2). Items for a teacher: NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { CompareView, Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import type { CodePart } from '../../src/engine/three/CodeStage';

export const PAGES: PageInfo[] = [
  { id: 'cell', label: 'Cell', icon: 'parts', title: 'Parts of a cell', goal: 'By the end you can name the parts of plant and animal cells.' },
  { id: 'water', label: 'Osmosis', short: 'Water', icon: 'works', title: 'Water in and out', goal: 'By the end you can say which way water moves, and why.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real cells', goal: 'By the end you can find cell parts on real photos.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Which kind of cell?', goal: 'By the end you can tell plant, animal and bacterial cells apart.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const SIZE = { onion: [960, 671], cheek: [960, 993], elodea: [1500, 1500], nucleus: [640, 480], mito: [640, 480], golgi: [640, 480], chloroplast: [680, 516], ecoli: [1920, 1305] } satisfies Record<string, [number, number]> as Record<'onion' | 'cheek' | 'elodea' | 'nucleus' | 'mito' | 'golgi' | 'chloroplast' | 'ecoli', [number, number]>;
const photo = (name: keyof typeof SIZE, at: [number, number], from: string, span: number) => ({ image: `/img/${name}.webp`, size: SIZE[name], at, from, span });

/* The same part is described the same way in both cells. */
const MEMBRANE: CodePart = { id: 'membrane', name: 'Cell membrane', text: 'The thin outer layer of every cell (plasma membrane). It lets only some things pass.', real: photo('cheek', [220, 470], 'cheek cell', 260) };
const CYTOPLASM: CodePart = { id: 'cytoplasm', name: 'Cytoplasm', text: 'The jelly-like material between the membrane and the nucleus. Many jobs happen in it.', real: photo('cheek', [400, 520], 'cheek cell', 260) };
const NUCLEUS: CodePart = { id: 'nucleus', name: 'Nucleus', text: 'The control centre. It has the cell’s genetic material (chromosomes) inside a membrane.', real: photo('nucleus', [290, 200], 'pancreas cell', 520) };
const MITO: CodePart = { id: 'mitochondrion', name: 'Mitochondria', text: 'Here food is broken down with oxygen to release energy (aerobic respiration).', real: photo('mito', [150, 285], 'lung cell', 330) };
const ER: CodePart = { id: 'er', name: 'Endoplasmic reticulum', text: 'A network of folded membranes that helps to make and move materials.', real: photo('nucleus', [575, 150], 'pancreas cell', 200) };
const GOLGI: CodePart = { id: 'golgi', name: 'Golgi apparatus', beyond: true, text: 'A stack of flat sacs that packs materials and sends them on.', real: photo('golgi', [300, 400], 'blood cell', 420) };

export const ANIMAL: CodePart[] = [
  MEMBRANE, CYTOPLASM, NUCLEUS, MITO, ER, GOLGI,
  { id: 'vacuole', name: 'Small vacuoles', text: 'Small sacs that hold water or other materials. Animal cells have none or small ones.' },
];
export const PLANT: CodePart[] = [
  { id: 'wall', name: 'Cell wall', text: 'A stiff layer outside the membrane. It gives the plant cell strength and shape.', real: photo('onion', [452, 195], 'onion skin', 300) },
  MEMBRANE, CYTOPLASM, NUCLEUS,
  { id: 'vacuole', name: 'Large vacuole', text: 'A big sac of cell sap. When it is full, it keeps the cell firm.', real: photo('onion', [505, 300], 'red onion skin', 300) },
  { id: 'chloroplast', name: 'Chloroplasts', text: 'Green bodies (a kind of plastid) where photosynthesis happens.', real: photo('chloroplast', [330, 250], 'leaf cell', 520) },
  MITO, ER, GOLGI,
];
export const MODEL_NOTE = 'A model with the front cut away, not a photo. Real cells are less tidy.';

const slide = (id: keyof typeof SIZE, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: `/img/${id}.webp`, size: SIZE[id], ...s });
export const SLIDES: Slide[] = [
  slide('onion', {
    title: 'Onion skin', mag: '×100', note: 'Skin of a red onion. Its own red colour shows the cells.', scale: { px: 343, text: '200 µm' },
    about: 'Plant cells fit together like bricks, each inside its wall.',
    labels: [
      { id: 'wall', name: 'Cell wall', at: [452, 195], text: 'The pale lines are the walls between neighbouring cells.' },
      { id: 'cell', name: 'One cell', at: [505, 305], text: 'One plant cell, with a fixed shape.' },
      { id: 'vacuole', name: 'Coloured vacuole', at: [690, 330], text: 'The red colour is held in the large vacuole that fills most of the cell.' },
    ],
  }),
  slide('cheek', {
    title: 'Cheek cells', mag: '×400', note: 'Cells from inside a human cheek, dyed with methylene blue.',
    about: 'Animal cells have no wall, so they look soft and irregular.',
    labels: [
      { id: 'nucleus', name: 'Nucleus', at: [310, 452], text: 'The dark oval is the nucleus. The dye makes it stand out.' },
      { id: 'cytoplasm', name: 'Cytoplasm', at: [405, 525], text: 'The paler material around the nucleus.' },
      { id: 'membrane', name: 'Cell membrane', at: [200, 462], text: 'The edge of the cell. The membrane itself is too thin to see separately.' },
    ],
  }),
  slide('elodea', {
    title: 'Living leaf cells', mag: '×400', note: 'Elodea, a water plant. No dye.',
    about: 'Living plant cells with green chloroplasts.',
    labels: [
      { id: 'wall', name: 'Cell wall', at: [566, 668], text: 'The firm outer layer of a plant cell.' },
      { id: 'chloroplast', name: 'Chloroplasts', at: [728, 1135], text: 'The small green dots. Photosynthesis happens in them.' },
    ],
  }),
  slide('nucleus', {
    title: 'A nucleus', mag: 'electron microscope', note: 'A cell of a mammal pancreas. Black and white, as electron photos are.', scale: { px: 26, text: '500 nm (half of a thousandth of a millimetre)' },
    about: 'An electron microscope shows much finer detail than a light microscope.',
    labels: [
      { id: 'nucleus', name: 'Nucleus', at: [290, 190], text: 'The large body in the middle. Dark and pale patches are its genetic material, packed or loose.' },
      { id: 'envelope', name: 'Nuclear membrane', at: [468, 290], text: 'The membrane around the nucleus.' },
      { id: 'er', name: 'Endoplasmic reticulum', at: [575, 150], text: 'The many parallel lines are folded membranes.' },
      { id: 'granule', name: 'Store granules', beyond: true, at: [590, 314], text: 'The black balls hold substances the pancreas will release.' },
    ],
  }),
  slide('mito', {
    title: 'Mitochondria', mag: 'electron microscope', note: 'Two mitochondria in a mammal lung cell.', scale: { px: 26, text: '50 nm' },
    about: 'Each one is wrapped in two membranes.',
    labels: [
      { id: 'one', name: 'Mitochondrion', at: [480, 175], text: 'Where food is broken down with oxygen to release energy.' },
      { id: 'edge', name: 'Outer membrane', at: [62, 215], text: 'The outer boundary.' },
      { id: 'folds', name: 'Inner folds', beyond: true, at: [135, 290], text: 'The inner membrane is folded (cristae), giving more surface to work on.' },
    ],
  }),
  slide('golgi', {
    title: 'Golgi apparatus', mag: 'electron microscope', beyond: true, note: 'Inside a human white blood cell.', scale: { px: 26, text: '50 nm' },
    about: 'A stack of flat sacs with small bubbles around it.',
    labels: [
      { id: 'stack', name: 'Stack of sacs', beyond: true, at: [300, 418], text: 'The curved, parallel lines are flat sacs.' },
      { id: 'bubble', name: 'Small sac (vesicle)', beyond: true, at: [232, 198], text: 'Carries materials to or from the stack.' },
    ],
  }),
  slide('chloroplast', {
    title: 'One chloroplast', mag: 'electron microscope', beyond: true, note: 'In a leaf cell of an Anemone plant.', scale: { px: 94, text: '1 µm (one thousandth of a millimetre)' },
    about: 'Inside a chloroplast are stacks of flat sacs.',
    labels: [
      { id: 'grana', name: 'Grana', beyond: true, at: [497, 152], text: 'Dark stacks that hold chlorophyll.' },
      { id: 'stroma', name: 'Stroma', beyond: true, at: [318, 243], text: 'The fluid around the stacks.' },
      { id: 'envelope', name: 'Double membrane', beyond: true, at: [232, 408], text: 'Two membranes around the chloroplast.' },
    ],
  }),
];

const side = (name: string, id: keyof typeof SIZE) => ({ name, image: `/img/${id}.webp`, size: SIZE[id] });
export const COMPARE: CompareView[] = [
  {
    id: 'plant-animal', title: 'Plant or animal', heads: ['Plant cell', 'Animal cell'],
    left: side('Plant: onion skin', 'onion'), right: side('Animal: human cheek', 'cheek'),
    note: 'Two real photos at different magnifications.',
    rows: [
      { what: 'Cell wall', a: 'Present', b: 'Absent' },
      { what: 'Shape', a: 'Fixed, box-like', b: 'Rounded or irregular' },
      { what: 'Vacuole', a: 'One large one', b: 'None, or small ones' },
      { what: 'Chloroplasts', a: 'In green parts (not in an onion bulb)', b: 'Absent' },
    ],
  },
  {
    id: 'bacterium', title: 'With a bacterium', heads: ['Our kind of cell', 'Bacterium'],
    left: side('Nucleus of a mammal cell', 'nucleus'), right: side('A bacterium (E. coli)', 'ecoli'),
    note: 'Different scales: that one nucleus is longer than the whole bacterium. Surface view of the bacterium.',
    rows: [
      { what: 'Nucleus', a: 'True nucleus with a membrane', b: 'No true nucleus (nucleoid)' },
      { what: 'Organelles wrapped in membranes', a: 'Present', b: 'Absent' },
      { what: 'Name of the type', a: 'Eukaryotic', b: 'Prokaryotic' },
    ],
  },
];

const ask = (image: keyof typeof SIZE, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: `/img/${image}.webp`, size: SIZE[image], note, ...question });
export const QUIZ: Question[] = [
  ask('onion', 'Onion skin.', { q: 'What are the marked lines between the cells?', mark: [452, 195], options: ['Cell walls', 'Nuclei', 'Chloroplasts', 'Mitochondria'], answer: 0, why: 'Plant cells are held in stiff walls.', page: 'microscope' }),
  ask('cheek', 'Human cheek cells.', { q: 'What is the marked dark oval?', mark: [310, 452], options: ['Vacuole', 'Cell wall', 'Nucleus', 'Chloroplast'], answer: 2, why: 'The nucleus takes up the dye strongly.', page: 'microscope' }),
  ask('cheek', 'Human cheek cells.', { q: 'Which part do these animal cells NOT have?', options: ['Nucleus', 'Cell membrane', 'Cytoplasm', 'Cell wall'], answer: 3, why: 'Animal cells have no cell wall.', page: 'compare' }),
  ask('mito', 'Electron microscope.', { q: 'What happens in these bodies, mitochondria?', options: ['Food is made using light', 'Energy is released from food', 'Water is stored', 'The cell wall is made'], answer: 1, why: 'Aerobic respiration releases energy in mitochondria.', page: 'cell' }),
  ask('elodea', 'Elodea, a water plant.', { q: 'Where does photosynthesis happen?', mark: [728, 1135], options: ['In the cell wall', 'In the nucleus', 'In chloroplasts', 'In the membrane'], answer: 2, why: 'Chloroplasts hold chlorophyll.', page: 'cell' }),
  ask('onion', 'Onion skin.', { q: 'A plant cell is put in very salty water. What happens?', options: ['Water leaves the cell', 'Water rushes into the cell', 'The wall dissolves', 'Nothing can cross'], answer: 0, why: 'By osmosis, water moves towards the saltier side.', page: 'water' }),
  ask('ecoli', 'A bacterium.', { q: 'What does a bacterium lack?', options: ['An outer boundary', 'A true nucleus', 'Genetic material', 'Cytoplasm'], answer: 1, why: 'Its genetic material lies in a nucleoid, with no nuclear membrane.', page: 'compare' }),
  ask('nucleus', 'Electron microscope.', { q: 'Which part is the control centre of the cell?', options: ['Cytoplasm', 'Vacuole', 'Mitochondrion', 'Nucleus'], answer: 3, why: 'The nucleus controls the cell’s activities.', page: 'cell' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'onion', what: 'Cells from a red onion epidermal peel (resized format)', by: 'Adrian J. Hunter', licence: 'CC BY-SA 3.0', url: commons('Cells_from_a_red_onion_epidermal_peel.tif') },
  { id: 'plasmolysis', what: 'Plasmolysis of red onion cells (resized format)', by: 'Suchkova', licence: 'CC BY 4.0', url: commons('%D0%9F%D0%BB%D0%B0%D0%B7%D0%BC%D0%BE%D0%BB%D0%B8%D0%B7_%D0%BA%D1%80%D0%B0%D1%81%D0%BD%D0%BE%D0%B3%D0%BE_%D0%BB%D1%83%D0%BA%D0%B0.jpg') },
  { id: 'cheek', what: 'Human cheek cells, methylene blue (resized)', by: 'Fritzmann2002', licence: 'CC BY-SA 4.0', url: commons('Human_Cheek_Cells_(Methylene_Blue_Stain).jpg') },
  { id: 'elodea', what: 'Elodea chloroplasts, 400× (resized)', by: 'Kelvinsong', licence: 'CC BY-SA 3.0', url: commons('Elodea_chloroplasts_1_400%C3%97.png') },
  { id: 'nucleus', what: 'Pancreatic acinar cells, electron microscope', by: 'Louisa Howard', licence: 'Public domain', url: commons('Pancreatic_acinar_cells_-_TEM.jpg') },
  { id: 'mito', what: 'Mitochondria, mammalian lung, electron microscope', by: 'Louisa Howard', licence: 'Public domain', url: commons('Mitochondria,_mammalian_lung_-_TEM.jpg') },
  { id: 'golgi', what: 'Human leukocyte showing Golgi, electron microscope', by: 'Louisa Howard', licence: 'Public domain', url: commons('Human_leukocyte,_showing_golgi_-_TEM.jpg') },
  { id: 'chloroplast', what: 'Chloroplast in a leaf of Anemone sp., electron microscope', by: 'and3k and caper437', licence: 'CC BY-SA 3.0', url: commons('Chloroplast_in_leaf_of_Anemone_sp_TEM_12000x.png') },
  { id: 'ecoli', what: 'Escherichia coli, scanning electron microscope (resized)', by: 'CDC / Evangeline Sowers, Janice Carr', licence: 'Public domain', url: commons('Escherichia_coli_(SEM).jpg') },
];

export const content: LessonContent = { name: 'The Cell', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
