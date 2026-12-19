/**
 * Words, labels and parts for the Kidney lesson, in school language with the book term in brackets.
 * Facts: docs/SYLLABUS.md, section 15. Items for a teacher: NOTES.md.
 */
import type { CompareView, Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'body', label: 'Body', icon: 'parts', title: 'The body’s waste removers', goal: 'By the end you can name the four parts of the urinary system.' },
  { id: 'inside', label: 'Inside', icon: 'layers', title: 'Inside a kidney', goal: 'By the end you can follow urine from the kidney into its tube.' },
  { id: 'urine', label: 'Urine', icon: 'works', title: 'How urine is made', goal: 'By the end you can explain filtering and taking back.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'The kidney, close up', goal: 'By the end you can spot a filter unit and kidney tubes.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Kidney and dialysis machine', goal: 'By the end you can say when a machine must clean the blood.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export interface Photo { image: string; size: [number, number]; at: [number, number]; from: string; span: number }

/** The parts of the see-through body, in the order of their numbers. */
export interface BodyPart { id: string; name: string; text: string; beyond?: boolean; nodes: string[]; photos?: (Photo & { tab: string })[] }
export const BODY: BodyPart[] = [
  {
    id: 'kidneys', name: 'Kidneys', nodes: ['kidney-left', 'kidney-right'],
    text: 'Two bean-shaped organs by the backbone. They clean wastes from blood and make urine.',
    photos: [
      { tab: 'Real kidney', image: '/img/whole.webp', size: [1100, 1100], at: [550, 550], from: 'a sheep’s kidney', span: 1100 },
      { tab: 'In a person', image: '/img/ultrasound.webp', size: [980, 725], at: [470, 345], from: 'ultrasound scan of a right kidney', span: 560 },
    ],
  },
  { id: 'ureters', name: 'Ureters', nodes: ['ureters'], text: 'Two thin tubes. Each one carries urine from a kidney down to the bladder.' },
  { id: 'bladder', name: 'Urinary bladder', nodes: ['bladder'], text: 'A muscular bag that stores urine until it is let out. Nerves let us control when.' },
  { id: 'urethra', name: 'Urethra', nodes: ['urethra'], text: 'The exit tube. Urine leaves the body through it. Only its first part is drawn here.' },
  {
    id: 'vessels', name: 'Blood vessels', nodes: ['arteries', 'veins'],
    text: 'An artery (red) takes blood with wastes into each kidney. A vein (blue) takes cleaned blood out.',
    photos: [{ tab: 'Real vessels', image: '/img/cast.webp', size: [1600, 1200], at: [800, 600], from: 'cast of the vessels of a cat’s kidney', span: 1180 }],
  },
  { id: 'backbone', name: 'Backbone', nodes: ['spine'], text: 'The kidneys lie in the belly (abdomen), towards the back, on either side of the backbone.' },
];
export const ABOUT = {
  excretion: 'Removing harmful wastes from the body is called excretion. Urea is a waste that contains nitrogen; uric acid is another.',
  system: 'Kidneys, ureters, urinary bladder and urethra together make the urinary system.',
  plants: 'Plants get rid of wastes too: they store them in vacuoles or old leaves, or give them out as resins and gums.',
};

export const VIEWS = [
  { id: 'whole', label: 'Whole body', note: 'A see-through model of real human anatomy, seen from the front. The body’s left side is on your right.' },
  { id: 'close', label: 'Close up', note: 'The urinary system from the front. The right kidney sits a little lower than the left one.' },
  { id: 'back', label: 'From behind', note: 'The same parts seen from the back: one kidney on each side of the backbone.' },
] as const;
export type BodyView = (typeof VIEWS)[number]['id'];

/* Real-tissue colours, as in the kidney lab. */
const cortex: TissueLook = { color: '#8c3b30', roughness: 0.42, clearcoat: 0.65, clearcoatRoughness: 0.22, sheen: 0.3, sheenColor: '#ffc4b6', rim: 0.28, rimColor: '#ff7058', ao: 0.8, mottle: 0.3, mottleTint: '#6c2a24' };
const pyramid: TissueLook = { color: '#a8453f', roughness: 0.42, clearcoat: 0.6, rim: 0.25, rimColor: '#ff7a6a', ao: 0.85, mottle: 0.35, mottleTint: '#6e2a30' };
const cups: TissueLook = { color: '#e7b98c', roughness: 0.4, clearcoat: 0.65, rim: 0.25, rimColor: '#ffd9ae', ao: 0.75, mottle: 0.15, mottleTint: '#c79770' };
const funnel: TissueLook = { ...cups, color: '#efd096' };
const tubeLook: TissueLook = { ...cups, color: '#e3c1a0' };
const artery: TissueLook = { color: '#c0362c', roughness: 0.34, clearcoat: 0.75, clearcoatRoughness: 0.18, rim: 0.28, rimColor: '#ff6a55', ao: 0.65, mottle: 0.1 };
const vein: TissueLook = { color: '#44508f', roughness: 0.36, clearcoat: 0.7, rim: 0.28, rimColor: '#93a2e8', ao: 0.65, mottle: 0.1 };

const cut = (at: [number, number], span: number): ModelPart['real'] => ({ image: '/img/cut.webp', size: [1600, 1019], at, span, from: 'a sheep’s kidney cut open' });
export const MODELS: Record<string, ModelData> = {
  kidney: {
    url: '/models/kidney.glb', rest: 'hide',
    parts: [
      { id: 'outer', name: 'Outer part (cortex)', beyond: true, nodes: ['kidney-capsule-left', 'renal-cortex-left', 'renal-columns-left'], look: cortex, real: cut([1300, 350], 450), text: 'The outer layer of the kidney. Many tiny filter units (nephrons) begin here.' },
      { id: 'pyramids', name: 'Cone-shaped parts (pyramids)', beyond: true, nodes: ['renal-pyramids-left', 'renal-papillae-left'], look: pyramid, real: cut([760, 340], 600), text: 'Striped cones made of many fine tubes. Urine drips from their tips.' },
      { id: 'cups', name: 'Collecting cups (calyces)', beyond: true, nodes: ['minor-calyces-left', 'major-calyces-left'], look: cups, text: 'Small cups that catch urine from the tips of the cones.' },
      { id: 'pelvis', name: 'Collecting funnel (renal pelvis)', beyond: true, nodes: ['renal-pelvis-left'], look: funnel, real: cut([760, 690], 640), text: 'The cups join into one funnel, which leads into the ureter.' },
      { id: 'ureter', name: 'Ureter', nodes: ['ureter-left'], look: tubeLook, text: 'The tube that takes urine to the urinary bladder. It is cut short here.' },
      { id: 'artery', name: 'Artery to the kidney (renal artery)', nodes: ['renal-artery-left', 'segmental-arteries-left'], look: artery, real: { image: '/img/cast.webp', size: [1600, 1200], at: [620, 540], span: 1100, from: 'cast of a cat’s kidney vessels' }, text: 'It brings blood carrying wastes into the kidney, then branches again and again.' },
      { id: 'vein', name: 'Vein from the kidney (renal vein)', nodes: ['renal-vein-left'], look: vein, text: 'It takes the cleaned blood out of the kidney.' },
    ],
    views: [
      { id: 'outside', label: 'Outside', from: [-0.25, 0.05, 1], hide: ['pyramids', 'cups', 'pelvis'], note: 'A model of a real human left kidney, seen from the front. Its tubes join on the side facing the backbone.' },
      { id: 'inside', label: 'See inside', from: [-0.1, 0, 1], ghost: ['outer', 'artery', 'vein'], list: ['outer', 'pyramids', 'cups', 'pelvis', 'ureter'], note: 'The outer part is made see-through. Urine collects from the cones into the cups, the funnel and the ureter.' },
      { id: 'blood', label: 'Blood supply', from: [-0.1, 0, 1], hide: ['pyramids', 'cups', 'pelvis'], ghost: ['outer', 'ureter'], list: ['artery', 'vein', 'outer'], note: 'Red: the artery and its branches. Blue: the main vein (its small branches are not in this model).' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'filter-unit', title: 'A filter unit', mag: 'light microscope', image: '/img/filter-unit.webp', size: [958, 554],
    note: 'A slice of a pig’s kidney, with dye. The red arrow and numbers are part of the original photo; they are not needed here.',
    about: 'Each filter unit (nephron) starts with a bunch of very thin blood vessels sitting in a cup (Bowman’s capsule).',
    labels: [
      { id: 'bunch', name: 'Bunch of capillaries (glomerulus)', at: [700, 300], text: 'Very thin blood vessels packed into a ball. Liquid is filtered out of the blood here.' },
      { id: 'space', name: 'Space inside the cup', at: [640, 83], text: 'The filtered liquid collects in this gap, then flows into the tube of the nephron.' },
      { id: 'cup', name: 'Wall of the cup (Bowman’s capsule)', at: [868, 128], text: 'The thin outer wall of the cup round the capillaries.' },
      { id: 'tube', name: 'A tube cut across', at: [98, 388], text: 'A kidney tube sliced through. Its wall is one ring of cells.' },
    ],
  }),
  slide({
    id: 'tubules', title: 'Kidney tubes', mag: '×400', image: '/img/tubules.webp', size: [1600, 902], note: 'Fine tubes in a kidney, cut open by the slicing, with dye.',
    about: 'After the cup, the filtered liquid flows along tubes (tubules). Cells in tube walls take useful things back.',
    labels: [
      { id: 'lumen', name: 'Space inside a tube', at: [385, 500], text: 'Liquid on its way to becoming urine flows through this space.' },
      { id: 'cell', name: 'Cell of the tube wall', at: [772, 352], text: 'The wall is a single layer of box-like cells.' },
      { id: 'nucleus', name: 'Nucleus', at: [990, 242], text: 'The control centre of a cell.' },
      { id: 'between', name: 'Between the tubes', at: [1330, 560], text: 'Thin tissue fills the gaps between tubes. Fine blood vessels run through it.' },
    ],
  }),
  slide({
    id: 'cast', title: 'Blood vessels', mag: 'no microscope', image: '/img/cast.webp', size: [1600, 1200], note: 'A cast of a cat’s kidney: the blood vessels were filled with a material that sets, and the rest was removed.',
    about: 'A kidney is packed with blood vessels, because it works by cleaning blood.',
    labels: [
      { id: 'main', name: 'Large vessel entering', at: [218, 218], text: 'Blood enters through a large vessel.' },
      { id: 'branch', name: 'Branch', at: [690, 330], text: 'The vessel splits into smaller and smaller branches.' },
      { id: 'fine', name: 'Finest branches', at: [700, 720], text: 'Thousands of fine twigs lead towards the filter units.' },
    ],
  }),
];

export const COMPARE: CompareView[] = [
  {
    id: 'dialysis', title: 'Kidney and dialysis machine', heads: ['Kidney', 'Dialysis machine'],
    left: { name: 'Kidney (sheep)', image: '/img/whole.webp', size: [1100, 1100] },
    right: { name: 'Dialysis machine', image: '/img/dialysis.webp', size: [900, 1250] },
    note: 'Two real photos, not to the same size. When kidneys fail, a machine cleans the blood: this is dialysis.',
    rows: [
      { what: 'What it is', a: 'An organ inside the body', b: 'A machine outside the body' },
      { what: 'Job', a: 'Removes wastes such as urea from blood', b: 'Cleans wastes such as urea from blood' },
      { what: 'When it works', a: 'All the time, in a healthy person', b: 'Used when the kidneys fail' },
      { what: 'What filters', a: 'Many tiny filter units (nephrons)', b: 'Fine tubes with a thin wall, bathed in a special liquid', beyond: true },
      { what: 'Taking useful things back', a: 'Yes, along the tubes', b: 'No taking back along tubes', beyond: true },
    ],
  },
];

const q = (question: Question) => question;
export const QUIZ: Question[] = [
  q({ q: 'What is excretion?', image: '/img/whole.webp', size: [1100, 1100], note: 'A sheep’s kidney.', options: ['Taking in food', 'Breathing in air', 'Removing harmful wastes from the body', 'Pumping blood'], answer: 2, why: 'Excretion means removing harmful wastes made in the body.', page: 'body' }),
  q({ q: 'Which tube carries urine from a kidney to the urinary bladder?', image: '/img/ultrasound.webp', size: [980, 725], note: 'A kidney seen by ultrasound.', options: ['Ureter', 'Urethra', 'Artery', 'Windpipe'], answer: 0, why: 'Each kidney has a ureter that leads to the bladder. The urethra is the exit tube.', page: 'body' }),
  q({ q: 'Where is urine stored until it is let out?', image: '/img/cut.webp', size: [1600, 1019], note: 'A sheep’s kidney cut open.', options: ['In the kidney', 'In the liver', 'In the urethra', 'In the urinary bladder'], answer: 3, why: 'The urinary bladder is a bag that stores urine.', page: 'body' }),
  q({ q: 'What is the marked bunch of very thin blood vessels doing?', image: '/img/filter-unit.webp', size: [958, 554], mark: [700, 300], note: 'A filter unit of a pig’s kidney. The red arrow and numbers belong to the original photo.', options: ['Digesting food', 'Filtering the blood', 'Storing urine', 'Making bones'], answer: 1, why: 'Liquid is filtered out of these capillaries into the cup round them.', page: 'urine' }),
  q({ q: 'What is the cup round that bunch of capillaries called?', image: '/img/filter-unit.webp', size: [958, 554], mark: [868, 128], note: 'A filter unit of a pig’s kidney. The red arrow and numbers belong to the original photo.', options: ['Urinary bladder', 'Ureter', 'Alveolus', 'Bowman’s capsule'], answer: 3, why: 'Bowman’s capsule collects the filtered liquid.', page: 'microscope' }),
  q({ q: 'In a healthy kidney, what is taken back from the filtered liquid along the tube?', image: '/img/tubules.webp', size: [1600, 902], note: 'Kidney tubes, ×400.', options: ['Glucose, amino acids, salts and much water', 'Only urea', 'Red blood cells', 'Nothing at all'], answer: 0, why: 'Useful substances are taken back into the blood (selective reabsorption).', page: 'urine' }),
  q({ q: 'The body has a lot of spare water. What happens?', image: '/img/tubules.webp', size: [1600, 902], note: 'Kidney tubes, ×400.', options: ['No urine is made', 'The kidneys stop filtering', 'Less water is taken back, so there is more urine', 'All the water is taken back'], answer: 2, why: 'The water taken back depends on how much spare water there is.', page: 'urine' }),
  q({ q: 'What can clean the blood when a person’s kidneys fail?', image: '/img/dialysis.webp', size: [900, 1250], note: 'A machine used in hospitals.', options: ['A microscope', 'A dialysis machine', 'A thermometer', 'An X-ray machine'], answer: 1, why: 'Dialysis uses a machine to remove wastes from the blood.', page: 'compare' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'body', what: '3D body, urinary organs, blood vessels and bones: BodyParts3D 4.0 (parts selected and simplified; front of pelvis smoothed; urethra cut short)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'model', what: '3D kidney: HuBMAP 3D Reference Organ Set for Female v1.5, as prepared for the kidney anatomy lab (left kidney only; ureter cut short; shading added)', by: 'Kristen Browne, Heidi Schlehlein and HRA contributors', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM352.BTSQ.586' },
  { id: 'branches', what: 'Branches of the kidney artery in the 3D kidney: BodyParts3D 4.0 (fitted to the kidney and trimmed)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
  { id: 'whole', what: 'Kidney of lamb 2 (cropped, resized, white margins added)', by: 'Jurfeld', licence: 'CC BY 4.0', url: commons('Kidney_of_lamb_2.jpg') },
  { id: 'cut', what: 'Kidney of lamb 7 (resized)', by: 'Jurfeld', licence: 'CC BY 4.0', url: commons('Kidney_of_lamb_7.jpg') },
  { id: 'filter-unit', what: 'Macula densa im Glomerulum einer Schweineniere (resized format)', by: 'M-J-G', licence: 'CC BY-SA 4.0', url: commons('Macula_densa_im_Glomerulum_einer_Schweineniere.jpg') },
  { id: 'tubules', what: 'Simple cuboidal epithelium: kidney tubules (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Epithelial_Tissues_Simple_Cuboidal_Epithelium_(41681552782).jpg') },
  { id: 'cast', what: 'Corrosion cast of a cat’s kidney (resized)', by: 'Андрюша Романов', licence: 'CC BY-SA 4.0', url: commons('%D0%9A%D0%BE%D1%80%D1%80%D0%BE%D0%B7%D0%B8%D0%BE%D0%BD%D0%BD%D1%8B%D0%B9_%D0%BF%D1%80%D0%B5%D0%BF%D0%B0%D1%80%D0%B0%D1%82_%D0%BF%D0%BE%D1%87%D0%BA%D0%B8_%D1%83_%D0%BA%D0%BE%D1%88%D0%BA%D0%B8.jpg') },
  { id: 'ultrasound', what: 'Right kidney seen on abdominal ultrasound (cropped)', by: 'Ptrump16', licence: 'CC BY-SA 4.0', url: commons('Right_kidney_seen_on_abdominal_ultrasound.jpg') },
  { id: 'dialysis', what: 'B. Braun Dialog dialysis machine (resized)', by: 'Jonas@sodratornet.se', licence: 'CC BY-SA 4.0', url: commons('Dialog-dialysis-machine-b-braun.jpg') },
];

export const content: LessonContent = { name: 'The Kidney', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
