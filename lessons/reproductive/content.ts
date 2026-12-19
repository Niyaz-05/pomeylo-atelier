/**
 * Words, labels and parts for the Reproductive system lesson, in plain school language.
 * Facts: docs/SYLLABUS.md, section 24. Items for a teacher or parent: NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';

export const PAGES: PageInfo[] = [
  { id: 'female', label: 'Female', icon: 'parts', title: 'Female reproductive organs', goal: 'By the end you can name the organs and say what the ovaries do.' },
  { id: 'male', label: 'Male', icon: 'layers', title: 'Male reproductive organs', goal: 'By the end you can name the organs and say what the testes make.' },
  { id: 'journey', label: 'Journey', icon: 'works', title: 'The egg’s journey', goal: 'By the end you can say what happens with and without fertilisation.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Cells and organs, close up', goal: 'By the end you can tell an egg cell from a sperm cell.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export const ABOUT = {
  puberty: 'Adolescence is about ages 10 to 19. During puberty, a part of adolescence, the body becomes able to reproduce.',
  cycle: 'The menstrual cycle is usually 28 to 30 days; 21 to 35 days is also healthy. Bleeding lasts a few days (your textbook gives the number). The cycle stops naturally at about 45 to 55 years.',
  testes: 'The testes lie in a bag of skin, the scrotum, because sperm need a cooler temperature. The urethra continues through the penis. These outer parts are not shown here.',
};
export const HEALTH = [
  'Keeping clean matters. Some infections, such as HIV-AIDS, can be passed on sexually, and people need protection from them.',
  'Family planning (contraception) methods include barrier methods, pills, the copper-T and surgery.',
  'Finding out the sex of a baby before birth is prohibited by law.',
];
export const PREGNANCY = [
  'An embryo settles in the lining of the uterus (implantation) and grows into a foetus.',
  'The placenta passes food and oxygen from the mother to the embryo, and removes wastes.',
  'Pregnancy lasts about nine months.',
];

/* Real-tissue colours. */
const wall: TissueLook = { color: '#b4605c', roughness: 0.45, clearcoat: 0.55, clearcoatRoughness: 0.25, rim: 0.25, rimColor: '#ff9a86', ao: 0.75, mottle: 0.25, mottleTint: '#8c3f46' };
const lining: TissueLook = { ...wall, color: '#a52f3c', mottle: 0.4, mottleTint: '#701c2c', clearcoat: 0.8 };
const tube: TissueLook = { ...wall, color: '#cf7f73' };
const ovary: TissueLook = { color: '#e3c3ae', roughness: 0.42, clearcoat: 0.6, rim: 0.25, rimColor: '#ffe0cc', ao: 0.8, mottle: 0.45, mottleTint: '#b98b7c' };
const neck: TissueLook = { ...wall, color: '#c7706f' };
const canal: TissueLook = { ...wall, color: '#a86a70' };
const testis: TissueLook = { ...ovary, color: '#dcc0ac', mottle: 0.25 };
const duct: TissueLook = { color: '#e0b77e', roughness: 0.4, clearcoat: 0.65, rim: 0.25, rimColor: '#ffdcae', ao: 0.7, mottle: 0.15, mottleTint: '#b98a58' };
const vesicle: TissueLook = { ...duct, color: '#c98c62' };
const gland: TissueLook = { ...wall, color: '#9d5a4e' };
const exit: TissueLook = { ...duct, color: '#c4616b' };
const bag: TissueLook = { color: '#c99a86', roughness: 0.5, clearcoat: 0.4, rim: 0.2, ao: 0.7, mottle: 0.2, mottleTint: '#a8786a' };

const pair = (...names: string[]) => names.flatMap((n) => [`${n}-left`, `${n}-right`]);
const photo = (image: string, size: [number, number], at: [number, number], span: number, from: string): ModelPart['real'] => ({ image: `/img/${image}.webp`, size, at, span, from });
const UTERUS = ['uterine-fundus', 'uterine-body', 'uterine-cornua', 'lower-uterine-segment', 'uterine-wall-anterior', 'uterine-wall-posterior'];

export const MODELS: Record<'female' | 'male', ModelData> = {
  female: {
    url: '/models/female.glb', rest: 'ghost',
    parts: [
      { id: 'ovary', name: 'Ovary', nodes: pair('ovary'), look: ovary, real: photo('ovary', [1500, 1000], [662, 520], 760, 'a human ovary, thinly sliced'), text: 'There are two. They release eggs, usually one a month, and make hormones.' },
      { id: 'tube', name: 'Fallopian tube (oviduct)', nodes: pair('tube-isthmus', 'tube-ampulla', 'tube-infundibulum', 'tube-fimbriae'), look: tube, real: photo('tube', [1300, 1173], [628, 574], 1150, 'a fallopian tube cut across'), text: 'Carries the egg from near an ovary to the uterus. Fertilisation happens here.' },
      { id: 'uterus', name: 'Uterus', nodes: UTERUS, look: wall, text: 'A hollow organ with a thick wall. A baby grows inside it during pregnancy.' },
      { id: 'lining', name: 'Lining of the uterus', nodes: ['endometrium'], look: lining, real: photo('lining', [1600, 1067], [700, 560], 1100, 'uterus lining, thinly sliced'), text: 'An embryo settles here. If the egg is not fertilised, the lining is shed (menstruation).' },
      { id: 'cervix', name: 'Cervix', nodes: ['cervix'], look: neck, text: 'The narrow lower end of the uterus.' },
      { id: 'vagina', name: 'Vagina', nodes: ['vagina', 'vaginal-fornix'], look: canal, text: 'The passage leading from the cervix to the outside of the body.' },
    ],
    views: [
      { id: 'front', label: 'Front', from: [0, 0.7, 0.72], hide: ['lining'], note: 'Internal organs from the front and a little above: a model of real human anatomy. The body’s left side is on your right.' },
      { id: 'inside', label: 'See inside', from: [0, 0.68, 0.73], ghost: ['uterus', 'cervix'], hide: ['vagina'], list: ['ovary', 'tube', 'uterus', 'lining', 'cervix'], note: 'From the front, a little above; vagina left out. The uterus wall is see-through. The lining is a drawn shape, not from a scan.' },
    ],
  },
  male: {
    url: '/models/male.glb', rest: 'ghost',
    parts: [
      { id: 'testis', name: 'Testis', nodes: pair('testis'), look: testis, real: photo('testis', [1100, 1142], [640, 640], 800, 'a testis, thinly sliced'), text: 'There are two testes. They make sperm and the hormone testosterone.' },
      { id: 'vas', name: 'Vas deferens (sperm duct)', nodes: pair('deferent-duct'), look: duct, text: 'A tube on each side that carries sperm from the testis towards the urethra.' },
      { id: 'vesicle', name: 'Seminal vesicle', nodes: pair('seminal-vesicle'), look: vesicle, text: 'A pair of glands. Their fluid joins the sperm.' },
      { id: 'prostate', name: 'Prostate gland', nodes: ['prostate'], look: gland, text: 'A gland below the bladder. Its fluid also joins the sperm.' },
      { id: 'urethra', name: 'Urethra', nodes: ['prostatic-urethra', 'membranous-urethra'], look: exit, text: 'The tube to the outside, for sperm and, at other times, urine. Only its first part is drawn.' },
      { id: 'bladder', name: 'Urinary bladder', nodes: ['urinary-bladder'], look: bag, text: 'It stores urine. It is not a reproductive organ; it helps you find the others.' },
    ],
    views: [
      { id: 'front', label: 'Front', from: [0.12, 0.12, 1], ghost: ['bladder'], list: ['testis', 'vas', 'vesicle', 'prostate', 'urethra', 'bladder'], note: 'Internal organs from the front: a model of real human anatomy. The bladder is see-through. Outer parts are not shown.' },
      { id: 'back', label: 'From behind', from: [-0.25, 0.15, -1], hide: ['urethra'], note: 'The same organs from behind: the seminal vesicles and prostate lie behind and below the bladder.' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'sperm', title: 'Sperm cells', mag: 'light microscope', image: '/img/sperm.webp', size: [1500, 990], note: 'Human sperm cells, coloured with dye.',
    about: 'Sperm are the male sex cells, made in the testes. Each one is very small and can swim.',
    labels: [
      { id: 'head', name: 'Head', at: [305, 405], text: 'The head holds the nucleus of the cell.' },
      { id: 'tail', name: 'Tail', at: [825, 725], text: 'The long thin tail moves the sperm along.' },
      { id: 'whole', name: 'One whole sperm cell', at: [1112, 228], text: 'A sperm is a single cell.' },
    ],
  }),
  slide({
    id: 'egg', title: 'Egg cell', mag: 'light microscope', image: '/img/egg.webp', size: [800, 800], note: 'A human egg cell (ovum) in a laboratory dish.',
    about: 'The egg is the female sex cell. It is far bigger than a sperm.',
    labels: [
      { id: 'cell', name: 'Egg cell', at: [333, 387], text: 'One large, round cell.' },
      { id: 'coat', name: 'Clear coat round the egg', at: [680, 333], text: 'A jelly-like layer around the egg cell.' },
    ],
  }),
  slide({
    id: 'ovary', title: 'In the ovary', mag: 'light microscope', image: '/img/ovary.webp', size: [1500, 1000], note: 'A thin slice of a human ovary, coloured with dye.',
    about: 'Inside an ovary, an egg lies surrounded by many small cells.',
    labels: [
      { id: 'cell', name: 'Egg cell', at: [750, 587], text: 'The large pink circle is an egg cell, cut through.' },
      { id: 'nucleus', name: 'Nucleus of the egg', at: [655, 517], text: 'The control centre of the egg cell.' },
      { id: 'helpers', name: 'Small cells around it', at: [380, 600], text: 'Many small cells surround the egg while it is in the ovary.' },
    ],
  }),
  slide({
    id: 'testis', title: 'In a testis', mag: 'light microscope', image: '/img/testis.webp', size: [1100, 1142], note: 'A thin slice of a testis, coloured with dye.',
    about: 'A testis is packed with very fine coiled tubes. Sperm are made in their walls.',
    labels: [
      { id: 'wall', name: 'Edge of a fine tube', at: [697, 295], text: 'The thin border of one of the tubes.' },
      { id: 'making', name: 'Cells that become sperm', at: [667, 610], text: 'The round cells here divide and change into sperm.' },
      { id: 'young', name: 'Heads of new sperm', at: [571, 762], text: 'Small dark shapes: sperm that are nearly formed.' },
      { id: 'space', name: 'Space in the tube', at: [895, 990], text: 'Sperm pass into this space and are carried away.' },
    ],
  }),
  slide({
    id: 'tube', title: 'Fallopian tube', mag: 'light microscope', image: '/img/tube.webp', size: [1300, 1173], note: 'A fallopian tube cut across, coloured with dye.',
    about: 'Fertilisation happens inside a fallopian tube. Its lining is folded many times.',
    labels: [
      { id: 'folds', name: 'Folded lining', at: [628, 574], text: 'The many folds of the inner lining.' },
      { id: 'wall', name: 'Wall of the tube', at: [130, 585], text: 'The thick outer wall of the tube.' },
      { id: 'vessel', name: 'Blood vessel', at: [260, 43], text: 'It carries blood for the tube.' },
    ],
  }),
  slide({
    id: 'lining', title: 'Uterus lining', mag: 'light microscope', image: '/img/lining.webp', size: [1600, 1067], note: 'A small piece of the lining of a uterus, sliced thin and dyed.',
    about: 'The lining of the uterus is soft tissue. An embryo settles into it.',
    labels: [
      { id: 'surface', name: 'Surface of the lining', at: [413, 267], text: 'The side that faces the space inside the uterus.' },
      { id: 'gland', name: 'A gland cut across', at: [640, 547], text: 'The rings are small tube-shaped glands, sliced through.' },
      { id: 'tissue', name: 'Soft tissue between', at: [1067, 933], text: 'The tissue that holds the glands and blood vessels.' },
    ],
  }),
];

const q = (question: Question) => question;
type Picture = Pick<Question, 'image' | 'size' | 'note'>;
const egg: Picture = { image: '/img/egg.webp', size: [800, 800], note: 'A human egg cell.' };
const sperm: Picture = { image: '/img/sperm.webp', size: [1500, 990], note: 'Human sperm cells.' };
const ov: Picture = { image: '/img/ovary.webp', size: [1500, 1000], note: 'A slice of an ovary.' };
const tu: Picture = { image: '/img/tube.webp', size: [1300, 1173], note: 'A fallopian tube cut across.' };
const li: Picture = { image: '/img/lining.webp', size: [1600, 1067], note: 'A slice of uterus lining.' };
const te: Picture = { image: '/img/testis.webp', size: [1100, 1142], note: 'A slice of a testis.' };
export const QUIZ: Question[] = [
  q({ ...ov, mark: [668, 525], q: 'The marked cell is in an ovary. What is it?', options: ['A sperm cell', 'A blood cell', 'An egg cell', 'A nerve cell'], answer: 2, why: 'Ovaries hold and release egg cells.', page: 'microscope' }),
  q({ ...te, q: 'What do the testes make?', options: ['Sperm and testosterone', 'Eggs', 'Urine', 'Food for the embryo'], answer: 0, why: 'The testes make sperm and the hormone testosterone.', page: 'male' }),
  q({ ...sperm, q: 'Why do the testes lie in the scrotum?', options: ['To store urine', 'To be close to the lungs', 'To digest food', 'Sperm need a cooler temperature'], answer: 3, why: 'Sperm need a temperature a little cooler than the rest of the body.', page: 'male' }),
  q({ ...tu, q: 'Where does fertilisation happen?', options: ['In the ovary', 'In the fallopian tube', 'In the vagina', 'In the urinary bladder'], answer: 1, why: 'A sperm joins the egg in a fallopian tube.', page: 'journey' }),
  q({ ...egg, q: 'What is formed when a sperm joins an egg?', options: ['A placenta', 'A foetus', 'An ovary', 'A zygote'], answer: 3, why: 'The joined cell is the zygote. It forms an embryo.', page: 'journey' }),
  q({ ...li, q: 'Where does the embryo settle (implantation)?', options: ['In the lining of the uterus', 'In the ovary', 'In the cervix', 'In the testis'], answer: 0, why: 'The embryo settles in the uterus lining and grows there.', page: 'journey' }),
  q({ ...li, q: 'What happens if the egg is not fertilised?', options: ['A placenta forms', 'The egg becomes a foetus', 'The uterus lining is shed (menstruation)', 'The ovaries are removed'], answer: 2, why: 'The lining is shed. This is menstruation, a normal part of the cycle.', page: 'journey' }),
  q({ ...egg, q: 'What does the placenta do?', options: ['Makes sperm', 'Passes food and oxygen to the embryo and removes wastes', 'Releases one egg a month', 'Stores urine'], answer: 1, why: 'The placenta passes food and oxygen from mother to embryo and removes wastes.', page: 'journey' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'female-model', what: '3D female internal organs: HuBMAP 3D Reference Organ Set for Female v1.5, as prepared for the reproductive anatomy lab (selected internal organs only; lining and egg path modelled by the lab)', by: 'Kristen Browne, Heidi Schlehlein and HRA contributors', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM352.BTSQ.586' },
  { id: 'male-model', what: '3D male internal organs: BodyParts3D 4.0, as prepared for the reproductive anatomy lab (selected internal organs only; short ducts and urethra parts modelled by the lab)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
  { id: 'sperm', what: 'Sperm stained (cropped, resized)', by: 'Bobjgalindo', licence: 'CC BY-SA 4.0', url: commons('Sperm_stained.JPG') },
  { id: 'egg', what: 'Oocyte with Zona pellucida (cropped to the egg, resized)', by: 'ZEISS Microscopy', licence: 'CC BY-SA 2.0', url: commons('Oocyte_with_Zona_pellucida_(27771482282).jpg') },
  { id: 'ovary', what: 'Ovum in Cumulus Oophorus, Human Ovary (resized)', by: 'Ed Uthman', licence: 'CC BY 2.0', url: commons('Ovum_in_Cumulus_Oophorus,_Human_Ovary_(6264021209).jpg') },
  { id: 'testis', what: 'Seminiferous tubule and sperm (cropped, resized)', by: 'Nephron', licence: 'CC BY-SA 3.0', url: commons('Seminiferous_tubule_and_sperm.jpg') },
  { id: 'tube', what: 'Normal Fallopian tube, cross section (resized)', by: 'Ed Uthman', licence: 'CC BY 2.0', url: commons('Normal_Fallopian_tube,_cross_section_(3884871084).jpg') },
  { id: 'lining', what: 'Proliferative phase endometrium, very low magnification (resized)', by: 'Nephron', licence: 'CC BY-SA 3.0', url: commons('Proliferative_phase_endometrium_--_very_low_mag.jpg') },
];

export const content: LessonContent = { name: 'The Reproductive System', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
