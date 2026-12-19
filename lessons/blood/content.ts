/**
 * Words, labels and parts for the Blood lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md section 12. Items for a teacher: NOTES.md.
 */
import type { Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import type { CodePart } from '../../src/engine/three/CodeStage';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'vessel', label: 'In a vessel', short: 'Vessel', icon: 'parts', title: 'What is in blood', goal: 'By the end you can name the parts of blood and their jobs.' },
  { id: 'separate', label: 'Separate', icon: 'layers', title: 'Blood in layers', goal: 'By the end you can say what is in each layer.' },
  { id: 'clot', label: 'Clotting', short: 'Clot', icon: 'works', title: 'Plugging a leak', goal: 'By the end you can explain how a tiny leak is plugged.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real blood', goal: 'By the end you can find blood cells on real photos.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const SIZE = { smear: [1920, 1082], capillary: [1280, 1029], white: [1200, 900], sem: [900, 1120], clot: [1023, 696], plasma: [860, 600] } satisfies Record<string, [number, number]> as Record<'smear' | 'capillary' | 'white' | 'sem' | 'clot' | 'plasma', [number, number]>;
const photo = (name: keyof typeof SIZE, at: [number, number], from: string, span: number) => ({ image: `/img/${name}.webp`, size: SIZE[name], at, from, span });

export const VESSEL_PARTS: CodePart[] = [
  { id: 'red', name: 'Red blood cells', text: 'Discs dented on both sides. Their red pigment (haemoglobin) holds oxygen strongly, so they carry oxygen.', real: photo('sem', [620, 450], 'electron microscope', 300) },
  { id: 'white', name: 'White blood cells', text: 'Larger cells, far fewer than red cells. They help to fight germs.', real: photo('white', [543, 520], 'stained smear', 330) },
  { id: 'platelet', name: 'Platelets', text: 'Tiny bits, much smaller than red cells. They help blood to clot and plug leaks.', real: photo('sem', [200, 250], 'electron microscope', 230) },
  { id: 'plasma', name: 'Plasma', text: 'The liquid part. It carries dissolved food, carbon dioxide, nitrogen wastes and salts.', real: photo('plasma', [380, 260], 'donated plasma', 620) },
  { id: 'wall', name: 'Vessel wall', text: 'The tube that holds the blood. Blood moves in arteries, veins and capillaries.', real: photo('capillary', [300, 420], 'a capillary (far smaller)', 560) },
];

export const SLIDES: Slide[] = [
  {
    id: 'smear', title: 'A smear of blood', mag: '×400', image: '/img/smear.webp', size: SIZE.smear, note: 'A thin smear of human blood, with dye.',
    about: 'Red cells are by far the most common cells. The dye makes the few white cells stand out dark.',
    labels: [
      { id: 'red', name: 'Red blood cell', at: [940, 925], text: 'A round disc. The paler middle is where it is thinnest.' },
      { id: 'white', name: 'White blood cell', at: [725, 262], text: 'Its dark nucleus has several lobes. Red cells have no dark centre like this.' },
      { id: 'white2', name: 'Another white cell', beyond: true, at: [778, 397], text: 'There are several kinds of white cell. This one has a large round nucleus.' },
      { id: 'plasma', name: 'Gap between cells', at: [900, 560], text: 'The pale background. Plasma lay between the cells before the smear dried.' },
    ],
  },
  {
    id: 'white', title: 'A white cell up close', mag: 'light microscope', image: '/img/white.webp', size: SIZE.white, note: 'Part of a stained human blood smear.',
    about: 'One white cell among many red cells. The small purple dots are platelets.',
    labels: [
      { id: 'white', name: 'White blood cell', at: [543, 520], text: 'Larger than the red cells around it, with a lobed purple nucleus.' },
      { id: 'red', name: 'Red blood cell', at: [704, 433], text: 'It shows no nucleus. (Beyond the book: grown human red cells have none.)' },
      { id: 'platelet', name: 'Platelet', at: [124, 105], text: 'A tiny purple dot, far smaller than a red cell.' },
    ],
  },
  {
    id: 'sem', title: 'Cells in 3D', mag: 'electron microscope', image: '/img/sem.webp', size: SIZE.sem, note: 'Surfaces of human blood cells. Black and white, as electron photos are.',
    about: 'This microscope shows surfaces, so you can see the real shapes.',
    labels: [
      { id: 'red', name: 'Red blood cell', at: [620, 450], text: 'The dent in the middle is easy to see.' },
      { id: 'white', name: 'White blood cell', at: [500, 635], text: 'A rough ball, quite unlike the smooth red discs.' },
      { id: 'platelet', name: 'Platelet', at: [200, 250], text: 'A small, irregular piece.' },
    ],
  },
  {
    id: 'capillary', title: 'Inside a capillary', mag: 'electron microscope', image: '/img/capillary.webp', size: SIZE.capillary, note: 'A capillary in the pancreas of a mammal, cut across.',
    about: 'The capillary is hardly wider than a red cell. Some fluid leaks out of capillaries into the spaces around cells.',
    scale: { px: 110, text: '1 µm (one thousandth of a millimetre)' },
    labels: [
      { id: 'red', name: 'Red blood cell', at: [520, 690], text: 'Cut through and bent. It looks dark in this kind of photo.' },
      { id: 'space', name: 'Inside the capillary', at: [640, 400], text: 'In life this space is filled with plasma.' },
      { id: 'wall', name: 'Thin wall', at: [262, 520], text: 'A very thin wall. Materials pass across it.' },
    ],
  },
  {
    id: 'clot', title: 'A clot', mag: 'electron microscope', image: '/img/clot.webp', size: SIZE.clot, note: 'Red cells held in a net of threads. The source does not state the method or size.',
    about: 'The net holds the cells together, making a plug.',
    labels: [
      { id: 'red', name: 'Trapped red cell', at: [572, 270], text: 'Red cells are squeezed out of shape inside the clot.' },
      { id: 'threads', name: 'Threads (fibrin)', beyond: true, at: [463, 383], text: 'Fine threads that form a net during clotting.' },
    ],
  },
];

const ask = (image: keyof typeof SIZE, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: `/img/${image}.webp`, size: SIZE[image], note, ...question });
export const QUIZ: Question[] = [
  ask('smear', 'A stained smear of blood.', { q: 'Blood is which kind of tissue?', options: ['A fluid connective tissue', 'A muscle tissue', 'A nervous tissue', 'A covering tissue'], answer: 0, why: 'Blood is a connective tissue that flows.', page: 'vessel' }),
  ask('sem', 'Electron microscope.', { q: 'What do the marked dented discs mainly carry?', mark: [620, 450], options: ['Salts', 'Fat', 'Oxygen', 'Germs'], answer: 2, why: 'They are red cells, and their haemoglobin holds oxygen.', page: 'vessel' }),
  ask('sem', 'Electron microscope.', { q: 'Which pigment in red cells binds oxygen?', options: ['Chlorophyll', 'Haemoglobin', 'Melanin', 'Bile'], answer: 1, why: 'Haemoglobin binds oxygen strongly.', page: 'vessel' }),
  ask('plasma', 'A bag of donated plasma.', { q: 'What is the liquid part of blood called?', options: ['Lymph', 'Urine', 'Bile', 'Plasma'], answer: 3, why: 'Plasma is the liquid part. The cells float in it.', page: 'separate' }),
  ask('smear', 'A stained smear of blood.', { q: 'How does most carbon dioxide travel in blood?', options: ['Dissolved in the blood', 'Inside platelets', 'As gas bubbles', 'It is not carried'], answer: 0, why: 'Most carbon dioxide travels dissolved.', page: 'vessel' }),
  ask('clot', 'A clot, electron microscope.', { q: 'Which tiny parts of blood help to make a plug like this?', options: ['Red cells alone', 'Nerve cells', 'Platelets', 'Fat cells'], answer: 2, why: 'Platelets help blood clot and plug leaks.', page: 'clot' }),
  ask('capillary', 'A capillary, electron microscope.', { q: 'Fluid leaks from capillaries into the spaces between cells. What is it called?', options: ['Plasma', 'Lymph (tissue fluid)', 'Urine', 'Bile'], answer: 1, why: 'Lymph is colourless and has less protein than plasma.', page: 'separate' }),
  ask('white', 'A stained smear of blood.', { q: 'What is the large marked cell?', mark: [543, 520], options: ['A red blood cell', 'A platelet', 'A nerve cell', 'A white blood cell'], answer: 3, why: 'It is larger than red cells and has a dyed nucleus. White cells help fight germs.', page: 'microscope' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'smear', what: 'Human blood smear, 400× (resized format)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Connective_Tissue_Human_Blood_Leukocyte_Survey_(41854907371).jpg') },
  { id: 'white', what: 'Red cells, platelets and a white cell in a blood smear (cropped)', by: 'Ajay Kumar Chaurasiya', licence: 'CC BY-SA 4.0', url: commons('RBCs,_Platelets,WBC_in_PBS.jpg') },
  { id: 'sem', what: 'Human blood cells, scanning electron microscope (resized)', by: 'Bruce Wetzel and Harry Schaefer', licence: 'Public domain', url: commons('SEM_blood_cells.jpg') },
  { id: 'capillary', what: 'A red blood cell in a capillary, electron microscope (resized format)', by: 'Louisa Howard', licence: 'Public domain', url: commons('A_red_blood_cell_in_a_capillary,_pancreatic_tissue_-_TEM.jpg') },
  { id: 'clot', what: 'Red blood cells in a clot (resized format)', by: 'Fuzis', licence: 'CC BY-SA 4.0', url: commons('Red_Blood_Cells_In_Clot.png') },
  { id: 'plasma', what: 'Bag of plasma (cropped)', by: 'Andykatib', licence: 'CC0 1.0', url: commons('Plasma_bag,_9_April_2024.jpg') },
];

export const content: LessonContent = { name: 'Blood', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
