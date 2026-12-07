/**
 * Words, labels and parts for the Heart lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md (Class 10 Life Processes; Class 7 ch 9). Items for a teacher: NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { CompareView, Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';

export const PAGES: PageInfo[] = [
  { id: 'heart', label: 'Heart', icon: 'parts', title: 'The outside of the heart', goal: 'By the end you can name the big tubes joined to the heart.' },
  { id: 'inside', label: 'Inside', icon: 'layers', title: 'Inside the heart', goal: 'By the end you can name the four chambers and say what valves do.' },
  { id: 'pumping', label: 'Pumping', short: 'Pump', icon: 'works', title: 'How the heart pumps', goal: 'By the end you can follow blood round its two loops.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Heart and blood, close up', goal: 'By the end you can spot muscle, blood vessels and blood cells.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Artery and vein', goal: 'By the end you can tell an artery from a vein.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

/* Real-tissue colours, as in the heart lab. */
const muscle: TissueLook = { color: '#8f3b33', roughness: 0.48, clearcoat: 0.55, clearcoatRoughness: 0.25, sheen: 0.35, sheenColor: '#ffc9bd', rim: 0.3, rimColor: '#ff6a55', ao: 0.85, mottle: 0.3, mottleTint: '#6e2a25', fat: 0.95, fatColor: '#e2c272' };
const artery: TissueLook = { color: '#d8a297', roughness: 0.42, clearcoat: 0.6, sheen: 0.3, sheenColor: '#ffe3da', rim: 0.2, ao: 0.75, mottle: 0.15, mottleTint: '#b67d72' };
const vein: TissueLook = { color: '#5e2a3e', roughness: 0.38, clearcoat: 0.7, sheen: 0.25, sheenColor: '#c48ba0', rim: 0.24, rimColor: '#b0506e', ao: 0.75, mottle: 0.12, mottleTint: '#3e1828' };
const coronary: TissueLook = { color: '#c8342c', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15, rim: 0.3, rimColor: '#ff6a55', ao: 0.6, mottle: 0.1 };
const richBlood: TissueLook = { color: '#c92522', roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.12, sheen: 0, rim: 0.3, rimColor: '#ff5040', ao: 0.5, mottle: 0.08 };
const poorBlood: TissueLook = { color: '#5b2a78', roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.12, sheen: 0, rim: 0.3, rimColor: '#9a66c8', ao: 0.5, mottle: 0.08 };
const flap: TissueLook = { color: '#e8d7bc', roughness: 0.4, clearcoat: 0.6, sheen: 0.3, sheenColor: '#fff3e0', rim: 0.18, rimColor: '#ffb79e', ao: 0.7, mottle: 0.12, mottleTint: '#cdb391' };

const part = (id: string, name: string, nodes: string[], look: TissueLook, text: string): ModelPart => ({ id, name, nodes, look, text });
const AORTA = part('aorta', 'Aorta', ['ascending-aorta', 'aortic-arch', 'descending-thoracic-aorta'], artery, 'The largest artery. It carries oxygen-rich blood from the heart to the body.');
const PULMONARY_ARTERY = part('pulmonary-artery', 'Pulmonary artery', ['pulmonary-trunk', 'right-pulmonary-artery', 'left-pulmonary-artery'], { ...artery, color: '#9c86b8' }, 'It carries oxygen-poor blood from the heart to the lungs.');
const PULMONARY_VEINS = part('pulmonary-veins', 'Pulmonary veins', ['right-superior-pulmonary-vein', 'right-inferior-pulmonary-vein', 'left-superior-pulmonary-vein', 'left-inferior-pulmonary-vein'], { ...vein, color: '#a8453c' }, 'They bring oxygen-rich blood from the lungs back to the heart.');
const VENA_CAVA = part('vena-cava', 'Vena cava', ['superior-vena-cava', 'inferior-vena-cava'], vein, 'Two large veins. They bring oxygen-poor blood from the body to the heart.');

export const MODELS: Record<string, ModelData> = {
  outside: {
    url: '/models/heart.glb', rest: 'hide',
    parts: [
      part('atria', 'Upper chambers (atria)', ['right-atrium-wall', 'left-atrium-wall'], { ...muscle, color: '#a0483c' }, 'The two upper chambers have thinner walls. They receive blood.'),
      part('ventricles', 'Lower chambers (ventricles)', ['ventricular-wall'], muscle, 'The two lower chambers have thick muscle walls. They pump blood out.'),
      AORTA, PULMONARY_ARTERY, VENA_CAVA, PULMONARY_VEINS,
      part('coronary', 'Vessels of the heart wall', ['left-main-coronary-artery', 'left-anterior-descending-artery', 'circumflex-artery', 'right-coronary-artery'], coronary, 'Small arteries on the surface bring blood to the heart muscle itself.'),
    ],
    views: [
      { id: 'front', label: 'Front', from: [0, 0.05, 1], note: 'A real human heart model, seen from the front. The heart’s right side is on your left.' },
      { id: 'back', label: 'Back', from: [0, 0.05, -1], note: 'The same heart from behind. Now the heart’s right side is on your right.' },
    ],
  },
  inside: {
    url: '/models/heart.glb', rest: 'hide',
    parts: [
      part('right-atrium', 'Right atrium', ['right-atrium'], poorBlood, 'Receives oxygen-poor blood from the body through the vena cava.'),
      part('right-ventricle', 'Right ventricle', ['right-ventricle'], poorBlood, 'Pumps oxygen-poor blood to the lungs.'),
      part('left-atrium', 'Left atrium', ['left-atrium'], richBlood, 'Receives oxygen-rich blood from the lungs.'),
      part('left-ventricle', 'Left ventricle', ['left-ventricle'], richBlood, 'Pumps oxygen-rich blood to the whole body. Its wall is the thickest.'),
      part('valves-in', 'Valves between chambers', ['tricuspid-valve', 'mitral-valve'], flap, 'Flaps between each atrium and ventricle. They stop blood flowing backwards.'),
      part('valves-out', 'Valves at the exits', ['pulmonary-valve', 'aortic-valve'], flap, 'Flaps where blood leaves the ventricles. They stop it coming back.'),
      part('walls', 'Muscle walls', ['right-atrium-wall', 'left-atrium-wall', 'ventricular-wall'], muscle, 'The walls are muscle. A wall (septum) keeps the two kinds of blood apart.'),
      AORTA, PULMONARY_ARTERY, VENA_CAVA, PULMONARY_VEINS,
    ],
    views: [
      { id: 'chambers', label: 'Chambers', from: [0, 0.05, 1], list: ['right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle', 'walls'], ghost: ['walls', 'aorta', 'pulmonary-artery', 'vena-cava', 'pulmonary-veins'], hide: ['valves-in', 'valves-out'], note: 'The walls are see-through. The solid shapes show the blood in each chamber: red is oxygen-rich, purple is oxygen-poor.' },
      { id: 'valves', label: 'Valves', from: [0, 0.75, 0.65], list: ['valves-in', 'valves-out', 'walls'], ghost: ['walls', 'right-atrium', 'right-ventricle', 'left-atrium', 'left-ventricle', 'aorta', 'pulmonary-artery', 'vena-cava', 'pulmonary-veins'], note: 'Seen from above and in front, with everything else see-through. The pale flaps are the valves.' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'muscle', title: 'Heart muscle', mag: '×400', image: '/img/muscle.webp', size: [1920, 1082], note: 'Heart muscle, cut along its fibres.',
    about: 'The wall of the heart is made of a special muscle (cardiac muscle). It works without rest.',
    labels: [
      { id: 'fibre', name: 'Muscle fibre', at: [610, 640], text: 'A long muscle cell. Heart muscle fibres are branched and joined to each other.' },
      { id: 'stripes', name: 'Stripes (striations)', at: [610, 420], text: 'Fine cross-stripes. Heart muscle is striped, yet we cannot control it (involuntary).' },
      { id: 'nucleus', name: 'Nucleus', at: [1332, 725], text: 'The control centre of a cell.' },
      { id: 'gap', name: 'Space between fibres', at: [440, 610], text: 'Thin tissue between the fibres, where tiny blood vessels run.' },
    ],
  }),
  slide({
    id: 'vessels', title: 'Three blood vessels', mag: 'light microscope', image: '/img/vessels.webp', size: [1920, 1313], note: 'Small vessels cut across, with dye. The numbers are part of the original photo.',
    about: 'One slide shows a small artery (1), a small vein (2) and a capillary (3).',
    labels: [
      { id: 'artery', name: 'Small artery', at: [770, 470], text: 'An artery carries blood away from the heart. This small one is called an arteriole.' },
      { id: 'wall', name: 'Thick wall', at: [345, 660], text: 'The thick, springy wall stands up to the push of the blood.' },
      { id: 'vein', name: 'Small vein', at: [1590, 700], text: 'A vein carries blood back to the heart. Its wall is thin. This small one is called a venule.' },
      { id: 'capillary', name: 'Capillary', at: [1040, 1010], text: 'The smallest vessel. Its wall is only one cell thick.' },
      { id: 'cells', name: 'Red blood cells', at: [610, 850], text: 'They carry oxygen.' },
    ],
  }),
  slide({
    id: 'capillary', title: 'Inside a capillary', mag: 'electron microscope', image: '/img/capillary.webp', size: [1280, 1029], note: 'A capillary in the pancreas of a mammal. Black and white, as electron photos are.',
    about: 'The capillary is hardly wider than the red cell inside it.', scale: { px: 110, text: '1 µm (one thousandth of a millimetre)' },
    labels: [
      { id: 'rbc', name: 'Red blood cell', at: [640, 735], text: 'Seen cut through, it looks bent. It carries oxygen.' },
      { id: 'space', name: 'Space for blood', at: [480, 340], text: 'Blood liquid (plasma) flows here.' },
      { id: 'wall', name: 'Capillary wall', at: [245, 560], text: 'One thin layer of cells. Oxygen, food and wastes pass across it.' },
      { id: 'outside', name: 'Body tissue', at: [1150, 330], text: 'The cells around the capillary that receive oxygen and food.' },
    ],
  }),
  slide({
    id: 'blood', title: 'Blood', mag: '×400', image: '/img/blood.webp', size: [1920, 1082], note: 'A thin smear of human blood, with dye.',
    about: 'Blood is a liquid tissue that carries cells.',
    labels: [
      { id: 'red', name: 'Red blood cell', at: [940, 742], text: 'The most common cell. Its red pigment (haemoglobin) carries oxygen.' },
      { id: 'white', name: 'White blood cell', at: [718, 258], text: 'It helps to fight germs. The dye shows its dark nucleus.' },
      { id: 'white2', name: 'Another white cell', at: [780, 392], text: 'There is more than one kind of white blood cell.' },
      { id: 'platelet', name: 'Platelet', at: [912, 683], text: 'A tiny piece that helps blood to clot at a cut.' },
    ],
  }),
];

export const COMPARE: CompareView[] = [
  {
    id: 'vessels', title: 'Artery and vein', heads: ['Artery', 'Vein'],
    left: { name: 'Small artery', image: '/img/artery.webp', size: [760, 720] },
    right: { name: 'Small vein', image: '/img/vein.webp', size: [760, 720] },
    note: 'Two small vessels cut from one slide, shown at the same size.',
    rows: [
      { what: 'Direction of blood', a: 'Away from the heart', b: 'Back to the heart' },
      { what: 'Wall', a: 'Thick and elastic', b: 'Thin' },
      { what: 'Push of blood (pressure)', a: 'High', b: 'Low' },
      { what: 'Valves inside', a: 'None along its length', b: 'Present' },
    ],
  },
];

const q = (question: Question) => question;
export const QUIZ: Question[] = [
  q({ q: 'How many chambers does the human heart have?', image: '/img/muscle.webp', size: [1920, 1082], note: 'Heart muscle.', options: ['Two', 'Three', 'Four', 'Five'], answer: 2, why: 'Two atria and two ventricles.', page: 'inside' }),
  q({ q: 'Which chamber receives oxygen-rich blood from the lungs?', image: '/img/blood.webp', size: [1920, 1082], note: 'Human blood.', options: ['Left atrium', 'Right atrium', 'Left ventricle', 'Right ventricle'], answer: 0, why: 'Pulmonary veins empty into the left atrium.', page: 'pumping' }),
  q({ q: 'Which chamber pumps blood to the whole body?', image: '/img/muscle.webp', size: [1920, 1082], note: 'Heart muscle.', options: ['Right atrium', 'Right ventricle', 'Left atrium', 'Left ventricle'], answer: 3, why: 'The left ventricle has the thickest wall and pumps into the aorta.', page: 'pumping' }),
  q({ q: 'What stops blood from flowing backwards in the heart?', image: '/img/muscle.webp', size: [1920, 1082], note: 'Heart muscle.', options: ['Capillaries', 'Valves', 'Platelets', 'Nerves'], answer: 1, why: 'Valves are flaps that let blood go one way only.', page: 'inside' }),
  q({ q: 'What is the marked vessel with the thick wall?', image: '/img/vessels.webp', size: [1920, 1313], mark: [350, 665], note: 'Small blood vessels.', options: ['A capillary', 'A vein', 'An artery', 'A nerve'], answer: 2, why: 'Arteries have thick, elastic walls.', page: 'microscope' }),
  q({ q: 'What is the marked cell?', image: '/img/blood.webp', size: [1920, 1082], mark: [940, 742], note: 'Human blood.', options: ['Red blood cell', 'White blood cell', 'Platelet', 'Muscle cell'], answer: 0, why: 'Red blood cells are the most common and carry oxygen.', page: 'microscope' }),
  q({ q: 'Where do oxygen and food pass from blood to body cells?', image: '/img/capillary.webp', size: [1280, 1029], note: 'A capillary, electron microscope.', options: ['In arteries', 'In veins', 'In the heart valves', 'In capillaries'], answer: 3, why: 'Capillary walls are one cell thick, so exchange happens there.', page: 'compare' }),
  q({ q: 'Blood passes through the heart twice in one full round. What is this called?', image: '/img/blood.webp', size: [1920, 1082], note: 'Human blood.', options: ['Single circulation', 'Double circulation', 'Digestion', 'Transpiration'], answer: 1, why: 'One loop goes to the lungs and one to the body.', page: 'pumping' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D heart: BodyParts3D 4.0 (parts selected and grouped)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
  { id: 'muscle', what: 'Cardiac muscle, 400× (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Muscle_Tissue_Intercalated_Discs_in_Cardiac_Muscle_(41931906821).jpg') },
  { id: 'vessels', what: 'Blutgefäße (1): small blood vessels (resized and cropped)', by: 'Rollroboter', licence: 'CC BY-SA 3.0', url: commons('Blutgef%C3%A4%C3%9Fe_(1).jpg') },
  { id: 'body', what: '3D body, heart, airways, kidneys, arteries and veins: BodyParts3D 4.0 (simplified; front of pelvis smoothed; soft lung shapes added)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'capillary', what: 'A red blood cell in a capillary, electron microscope (resized format)', by: 'Louisa Howard', licence: 'Public domain', url: commons('A_red_blood_cell_in_a_capillary,_pancreatic_tissue_-_TEM.jpg') },
  { id: 'blood', what: 'Human blood smear, 400× (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Connective_Tissue_Human_Blood_Leukocyte_Survey_(41854907371).jpg') },
];

export const content: LessonContent = { name: 'The Heart', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
