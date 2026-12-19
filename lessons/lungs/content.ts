/**
 * Words, labels and parts for the Lungs lesson, in school language with the science word in brackets.
 * Facts: docs/SYLLABUS.md, section 13. Items for a teacher: NOTES.md.
 */
import type { Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'lungs', label: 'Lungs', icon: 'parts', title: 'The lungs and air tubes', goal: 'By the end you can name the path air takes into the lungs.' },
  { id: 'breathing', label: 'Breathing', short: 'Breathe', icon: 'works', title: 'How we breathe', goal: 'By the end you can say what moves when you breathe in and out.' },
  { id: 'sacs', label: 'Air sacs', icon: 'layers', title: 'Swapping gases in the air sacs', goal: 'By the end you can say which gas goes which way.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Lungs and windpipe, close up', goal: 'By the end you can spot air sacs, cartilage and cilia.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

/* Real-tissue colours, as in the lungs lab. */
const lung: TissueLook = { color: '#d9958e', roughness: 0.62, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.5, sheenColor: '#ffd9d2', rim: 0.32, rimColor: '#ff8a7a', ao: 0.85, mottle: 0.6, mottleTint: '#5d5560' };
const airway: TissueLook = { color: '#e0bfae', roughness: 0.5, clearcoat: 0.45, sheen: 0.3, rim: 0.18, ao: 0.7, mottle: 0.15, mottleTint: '#c9aa9a' };
const cartilage: TissueLook = { color: '#f1eadb', roughness: 0.42, clearcoat: 0.55, sheen: 0.2, rim: 0.12, ao: 0.7, mottle: 0.1 };
const voice: TissueLook = { color: '#dcc590', roughness: 0.45, clearcoat: 0.5, sheen: 0.25, rim: 0.14, ao: 0.8, mottle: 0.15, mottleTint: '#c9b48e' };
const mainTube: TissueLook = { ...airway, color: '#cf8f80' };
const artery: TissueLook = { color: '#8d7bb0', roughness: 0.4, clearcoat: 0.6, sheen: 0.25, rim: 0.2, ao: 0.7, mottle: 0.12 };
const veins: TissueLook = { color: '#a8453c', roughness: 0.35, clearcoat: 0.7, sheen: 0.2, rim: 0.22, rimColor: '#e0706a', ao: 0.7, mottle: 0.12 };

const SEGMENTS = {
  right: ['apical', 'posterior', 'anterior', 'lateral', 'medial', 'superior', 'medial-basal', 'anterior-basal', 'lateral-basal', 'posterior-basal'],
  left: ['apical', 'posterior', 'anterior', 'superior-lingular', 'inferior-lingular', 'superior', 'medial-basal', 'anterior-basal', 'lateral-basal', 'posterior-basal'],
};
const BRANCHES = {
  right: ['upper-lobar', 'middle-lobar', 'lower-lobar', ...SEGMENTS.right],
  left: ['upper-lobar', 'lower-lobar', ...SEGMENTS.left],
};
const sides = ['right', 'left'] as const;

const ALVEOLI = { image: '/img/alveoli.webp', size: [2146, 1460] as [number, number], at: [1000, 290] as [number, number], from: 'lung slice', span: 800 };
const part = (id: string, name: string, nodes: string[], look: TissueLook, text: string, more: Partial<ModelPart> = {}): ModelPart => ({ id, name, nodes, look, text, ...more });

export const PARTS: ModelPart[] = [
  part('voice-box', 'Voice box (larynx)', ['thyroid-cartilage', 'cricoid-cartilage', 'epiglottis', 'arytenoid-cartilages', 'corniculate-cartilages'], voice, 'Air from the nose passes down the throat and through the voice box into the windpipe.', { beyond: true }),
  part('windpipe', 'Windpipe', ['trachea', 'carina'], airway, 'The tube that carries air down from the throat. Its science name is trachea.',
    { real: { image: '/img/lining.webp', size: [2176, 1227], at: [900, 560], from: 'windpipe lining', span: 700 } }),
  part('rings', 'Rings of cartilage', ['tracheal-cartilage', 'right-main-bronchus-cartilage', 'left-main-bronchus-cartilage'], cartilage, 'Firm, bendy rings (cartilage) keep the air passage from collapsing.',
    { real: { image: '/img/ring.webp', size: [1680, 1050], at: [1000, 815], from: 'windpipe cut across (a mammal)', span: 900 } }),
  part('main-branches', 'Two main branches', ['right-main-bronchus', 'left-main-bronchus'], mainTube, 'The windpipe branches into two tubes, one to each lung. Each is called a bronchus.'),
  part('fine-branches', 'Finer branches', [...sides.flatMap((s) => BRANCHES[s].map((b) => `${s}-${b}-bronchus`)), 'right-bronchial-cartilage', 'left-bronchial-cartilage'], mainTube, 'Inside each lung the tubes branch again and again, getting finer. They end in tiny air sacs (alveoli), too small to show on this model.',
    { real: { ...ALVEOLI, at: [1075, 750], from: 'a small air tube in a lung', span: 900 } }),
  part('right-lung', 'Right lung', [...SEGMENTS.right.map((s) => `right-${s}-segment`), 'right-hilum'], lung, 'A soft, spongy organ filled with millions of tiny air sacs. The rib cage protects it.', { real: ALVEOLI }),
  part('left-lung', 'Left lung', [...SEGMENTS.left.map((s) => `left-${s}-segment`), 'left-hilum'], lung, 'The left lung is a little smaller. It leaves room for the heart.', { real: ALVEOLI }),
  part('to-lungs', 'Vessels to the lungs', ['pulmonary-trunk', 'right-pulmonary-artery', 'left-pulmonary-artery'], artery, 'They bring oxygen-poor blood from the heart to the lungs (pulmonary arteries).'),
  part('from-lungs', 'Vessels back to the heart', ['right-superior-pulmonary-vein', 'right-inferior-pulmonary-vein', 'left-superior-pulmonary-vein', 'left-inferior-pulmonary-vein'], veins, 'They carry oxygen-rich blood from the lungs to the heart (pulmonary veins).'),
];

export const MODELS: Record<string, ModelData> = {
  lungs: {
    url: '/models/lungs.glb', rest: 'hide', parts: PARTS,
    views: [
      { id: 'outside', label: 'Outside', from: [0.12, 0.02, 1], hide: ['fine-branches', 'to-lungs', 'from-lungs', 'main-branches'], note: 'A 3D model made from real human anatomy, seen from the front. The right lung is on your left.' },
      { id: 'tubes', label: 'Air tubes', from: [0.05, 0, 1], ghost: ['right-lung', 'left-lung'], list: ['voice-box', 'windpipe', 'rings', 'main-branches', 'fine-branches', 'right-lung', 'left-lung'], hide: ['to-lungs', 'from-lungs'], note: 'The lungs are made see-through to show the tree of air tubes inside.' },
      { id: 'blood', label: 'Blood', from: [0, 0, 1], ghost: ['right-lung', 'left-lung', 'fine-branches'], list: ['to-lungs', 'from-lungs', 'windpipe', 'right-lung', 'left-lung'], hide: ['main-branches'], note: 'The big blood vessels of the lungs. Purple: oxygen-poor. Red: oxygen-rich.' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'alveoli', title: 'Air sacs', mag: 'light microscope', image: '/img/alveoli.webp', size: [2146, 1460], note: 'A thin slice of human lung, with dye.',
    about: 'Most of a lung is air sacs (alveoli). Their walls are very thin, with many tiny blood vessels. This makes it easy for gases to pass.',
    labels: [
      { id: 'sac', name: 'Air sac (alveolus)', at: [1215, 340], text: 'The pale space holds air. Many sacs together give a very large surface for swapping gases.' },
      { id: 'wall', name: 'Thin wall', at: [790, 345], text: 'Only a very thin layer lies between the air and the blood. Tiny blood vessels run in it.' },
      { id: 'tube', name: 'Small air tube', at: [975, 745], text: 'A fine branch of the air tubes, cut across. Its lining is folded.', beyond: true },
      { id: 'vessel', name: 'Blood vessel', at: [2040, 262], text: 'A larger blood vessel with a thick wall, cut across.' },
    ],
  }),
  slide({
    id: 'ring', title: 'Windpipe ring', mag: 'light microscope', image: '/img/ring.webp', size: [1680, 1050], note: 'Part of a mammal’s windpipe, cut across, with dye. The black bar is part of the original photo.',
    about: 'The cartilage ring holds the windpipe open, so that it does not collapse.', scale: { px: 302, text: '500 µm (half a millimetre)' },
    labels: [
      { id: 'cartilage', name: 'Cartilage ring', at: [1065, 842], text: 'The pale, firm band. It keeps the air passage open.' },
      { id: 'lining', name: 'Inner lining', at: [975, 790], text: 'The dark layer that faces the air.' },
      { id: 'space', name: 'Air passage', at: [880, 700], text: 'Air flows through this space on its way to and from the lungs.' },
      { id: 'outer', name: 'Outer layer', at: [1070, 905], text: 'Tissue that wraps round the outside of the windpipe.' },
    ],
  }),
  slide({
    id: 'lining', title: 'Windpipe lining', mag: '×200', image: '/img/lining.webp', size: [2176, 1227], note: 'The wall of a mammal’s windpipe, with dye.',
    about: 'The lining makes sticky mucus. Dust and germs stick to it, and tiny hairs (cilia) move the mucus up, away from the lungs.',
    labels: [
      { id: 'cilia', name: 'Cilia', at: [808, 462], text: 'A fringe of tiny hairs on the cells that face the air.', beyond: true },
      { id: 'mucus-cell', name: 'Mucus-making cell', at: [872, 592], text: 'The pale cells make sticky mucus, which traps dust.', beyond: true },
      { id: 'gland', name: 'Gland', at: [1040, 850], text: 'A group of cells that makes a liquid for the lining.', beyond: true },
      { id: 'cartilage', name: 'Cartilage', at: [1503, 655], text: 'Part of a ring that keeps the windpipe open. Each small dark dot is a cartilage cell.' },
      { id: 'air', name: 'Air passage', at: [400, 600], text: 'The inside of the windpipe, where air flows.' },
    ],
  }),
  slide({
    id: 'cilia', title: 'Cilia', mag: 'electron microscope', image: '/img/cilia.webp', size: [1024, 975], note: 'The surface of an air-tube lining. Black and white, as electron photos are.', beyond: true,
    about: 'Seen from above, cilia look like a thick carpet. They beat together and sweep mucus, with its trapped dust, up towards the throat.', scale: { px: 180, text: '2 µm (two thousandths of a millimetre)' },
    labels: [
      { id: 'cilia', name: 'Cilia', at: [420, 360], text: 'Tiny hairs that stand up from a lining cell.', beyond: true },
      { id: 'bare', name: 'Cell without cilia', at: [905, 840], text: 'Its surface carries only very short bumps.', beyond: true },
    ],
  }),
  slide({
    id: 'smoker', title: 'Smoker’s lung', mag: 'light microscope', image: '/img/smoker.webp', size: [869, 727], note: 'Inside an air sac of a person who smoked, with dye.',
    about: 'Smoking damages the lungs. Here cells inside an air sac are loaded with dark material that was breathed in.',
    labels: [
      { id: 'cleaner', name: 'Cleaning cell', at: [240, 262], text: 'A cell that swallows dirt in the air sacs (macrophage). Several are crowded together here.', beyond: true },
      { id: 'specks', name: 'Dark specks', at: [588, 285], text: 'Black grains inside the cells. Smoke leaves such material behind; dirty air can add to it.', beyond: true },
      { id: 'wall', name: 'Air sac wall', at: [735, 440], text: 'The thin tissue round the air sac.' },
      { id: 'air', name: 'Air space', at: [650, 540], text: 'Room that should be free for air.' },
    ],
  }),
];

const q = (question: Question) => question;
const alveoli = { image: '/img/alveoli.webp', size: [2146, 1460] as [number, number], note: 'A slice of human lung.' };
const ring = { image: '/img/ring.webp', size: [1680, 1050] as [number, number], note: 'A windpipe cut across.' };
const xray = { image: '/img/xray.webp', size: [1929, 2207] as [number, number], note: 'A chest X-ray of a real person. The domed edge below the dark lungs is the diaphragm.' };
export const QUIZ: Question[] = [
  q({ q: 'Which path does air take on its way in?', ...ring, options: ['Windpipe, nose, air sacs', 'Nose, air sacs, windpipe', 'Nose, windpipe, air sacs', 'Air sacs, windpipe, nose'], answer: 2, why: 'Air goes in through the nose, down the throat and windpipe, along finer branches, to the air sacs.', page: 'lungs' }),
  q({ q: 'What is the job of the marked cartilage ring?', ...ring, mark: [1065, 842], options: ['It keeps the air passage open', 'It pumps air', 'It carries oxygen in the blood', 'It digests dust'], answer: 0, why: 'Rings of cartilage stop the air passage collapsing.', page: 'lungs' }),
  q({ q: 'You breathe in. Which way does the diaphragm move?', ...xray, options: ['Up', 'It does not move', 'To one side', 'Down'], answer: 3, why: 'The diaphragm moves down and the ribs move up and out, so the space gets bigger.', page: 'breathing' }),
  q({ q: 'What protects the lungs?', ...xray, options: ['The skull', 'The rib cage', 'The backbone only', 'The diaphragm only'], answer: 1, why: 'The ribs form a cage round the lungs.', page: 'breathing' }),
  q({ q: 'What is the marked pale space?', ...alveoli, mark: [1010, 255], options: ['A blood vessel', 'The windpipe', 'A rib', 'An air sac (alveolus)'], answer: 3, why: 'The lung is full of air sacs with very thin walls.', page: 'microscope' }),
  q({ q: 'In the air sacs, which way does oxygen pass?', ...alveoli, options: ['From the blood into the air', 'From the air into the blood', 'It stays in the air', 'From the blood into the windpipe'], answer: 1, why: 'Oxygen passes into the blood; carbon dioxide passes out of it.', page: 'sacs' }),
  q({ q: 'Compared with air breathed in, air breathed out has…', ...alveoli, options: ['more carbon dioxide', 'more oxygen', 'no oxygen at all', 'exactly the same gases'], answer: 0, why: 'Carbon dioxide rises from about 0.04% to 4–5%. Oxygen falls from about 21% to 16–17%.', page: 'sacs' }),
  q({ q: 'How is respiration different from breathing?', ...alveoli, options: ['They are the same thing', 'Respiration only moves the ribs', 'Respiration releases energy from glucose', 'Respiration happens only in the nose'], answer: 2, why: 'Breathing moves air. Respiration is a chemical change that releases energy from glucose.', page: 'sacs' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D lungs and air tubes: HuBMAP Human Reference Atlas, female lung and organ set (parts selected, simplified; fitted into the rib cage on the Breathing page)', by: 'Kristen Browne, Heidi Schlehlein and HRA contributors', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM994.HXJP.575' },
  { id: 'chest', what: '3D rib cage, backbone, diaphragm, heart and chest skin: BodyParts3D 4.0 (parts selected, grouped and cut to the chest)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'alveoli', what: 'Normal lung: air sacs round a small air tube (resized format)', by: 'Yale Rosen', licence: 'CC BY-SA 2.0', url: commons('Normal_lung_(5414785258).jpg') },
  { id: 'ring', what: 'Trachea (mammal) histology cross-section, low magnification (resized format)', by: 'Magscope', licence: 'CC BY-SA 4.0', url: commons('Trachea_(mammal)_histology_cross-section_low_mag.png') },
  { id: 'lining', what: 'Pseudostratified columnar epithelium of a windpipe, 200× (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Epithelial_Tissues_Pseudostratified_Columnar_Epithelium_(41783111911).jpg') },
  { id: 'cilia', what: 'Bronchiolar epithelium, scanning electron microscope (caption strip cut off, scale bar redrawn)', by: 'Louisa Howard', licence: 'Public domain', url: commons('Bronchiolar_epithelium_4_-_SEM.jpg') },
  { id: 'xray', what: 'Normal chest X-ray from the front (resized format)', by: 'Mikael Häggström', licence: 'CC0 1.0', url: commons('Normal_posteroanterior_(PA)_chest_radiograph_(X-ray).jpg') },
  { id: 'smoker', what: 'Smoker’s macrophages with anthracotic stippling (resized format)', by: 'Mikael Häggström, M.D.', licence: 'CC0 1.0', url: commons('Histopathology_of_smoker%27s_macrophages_with_anthracotic_stippling.jpg') },
];

export const content: LessonContent = { name: 'The Lungs', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
