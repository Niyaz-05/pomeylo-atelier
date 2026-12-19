/**
 * Words, labels and pictures for the Seed lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md, section 10. What it could not confirm, and items for a teacher: NOTES.md.
 */
import type { Credit, Label, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';
import type { CodePart } from '../../src/engine/three/CodeStage';

export const PAGES: PageInfo[] = [
  { id: 'seed', label: 'Seed', icon: 'parts', title: 'Inside a seed', goal: 'By the end you can name the parts of a seed.' },
  { id: 'photos', label: 'Photos', icon: 'microscope', title: 'Real seeds', goal: 'By the end you can find seed parts on real photos.' },
  { id: 'sprout', label: 'Sprouting', short: 'Sprout', icon: 'works', title: 'Wake the seed', goal: 'By the end you can say what a seed needs to sprout.' },
  { id: 'travel', label: 'Fruit & travel', short: 'Travel', icon: 'layers', title: 'Fruits and travelling seeds', goal: 'By the end you can say how fruits form and seeds travel.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const SIZE = {
  peanut: [1600, 1600], broadbean: [1600, 1568], gram: [1600, 1051], capsella: [1600, 1138], stages: [1800, 1285],
  pod: [1500, 423], wind: [1500, 916], burr: [1500, 1243], coconut: [1050, 1400],
} as const satisfies Record<string, readonly [number, number]>;
export type Photo = keyof typeof SIZE;
export const image = (name: Photo) => ({ image: `/img/${name}.webp`, size: [...SIZE[name]] as [number, number] });
const real = (name: Photo, at: [number, number], from: string, span: number) => ({ ...image(name), at, from, span });

/* ---------- the 3D bean of the first page, in the order of its numbers ---------- */
const COAT = { id: 'coat', name: 'Seed coat', text: 'The tough outer cover of the seed. It protects what is inside.' };
/** The bean split into its two halves. */
export const OPENED: CodePart[] = [
  { ...COAT, real: real('broadbean', [800, 790], 'broad bean seed coat', 1700) },
  { id: 'cotyledon', name: 'Cotyledon', text: 'One of two thick seed leaves. They hold stored food for the young plant. Beans, peas and gram have two (dicot seeds).', real: real('peanut', [330, 640], 'inside a peanut', 800) },
  { id: 'plumule', name: 'Plumule', text: 'The tiny young shoot with its first leaves. It grows into the stem and leaves.', real: real('peanut', [800, 570], 'peanut embryo', 760) },
  { id: 'radicle', name: 'Radicle', text: 'The tiny young root. It is the first part to come out when the seed sprouts.', real: real('gram', [1180, 410], 'gram seed sprouting', 1000) },
];
export const WHOLE: CodePart[] = [
  { ...COAT, real: real('broadbean', [1000, 800], 'broad bean seed', 1500) },
  { id: 'hilum', name: 'Seed scar (hilum)', beyond: true, text: 'The mark left where the seed was joined to the inside of the fruit.' },
];
export const MODEL_NOTE = 'A model of a soaked bean seed, not a photo.';
export const ABOUT = [
  'A seed holds a young plant (embryo). Here the embryo is the radicle, the plumule and the two cotyledons.',
  'When conditions suit, the seed sprouts (germination) and grows into a young plant (seedling).',
];

/* ---------- real photos ---------- */
const slide = (id: Photo, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, ...image(id), ...s });
export const SLIDES: Slide[] = [
  slide('peanut', {
    title: 'Opened peanut', mag: 'close-up', note: 'A peanut seed opened up: one half, with the young plant lying on it.',
    about: 'The big pale half is a cotyledon. The small shaped piece on it is the rest of the young plant.',
    labels: [
      { id: 'cotyledon', name: 'Cotyledon', at: [260, 620], text: 'One of the two thick seed leaves, full of stored food.' },
      { id: 'plumule', name: 'Plumule', at: [1060, 440], text: 'Tiny folded leaves of the young shoot.' },
      { id: 'radicle', name: 'Radicle', at: [770, 1300], text: 'The pointed end that grows into the root.' },
    ],
  }),
  slide('broadbean', {
    title: 'Broad bean', mag: 'whole', note: 'A whole broad bean seed on squared paper. The squares are 5 mm wide.',
    about: 'From outside you see the seed coat. The embryo is hidden inside.', scale: { px: 336, text: '5 mm' },
    labels: [{ id: 'coat', name: 'Seed coat', at: [1130, 830], text: 'The smooth, tough cover round the whole seed.' }],
  }),
  slide('gram', {
    title: 'Sprouting gram', mag: 'close-up', note: 'A gram (chickpea) seed that has just sprouted.',
    about: 'Germination has begun: the root has pushed out of the seed.',
    labels: [
      { id: 'radicle', name: 'Radicle', at: [1210, 405], text: 'The young root, first to come out. It grows into the root of the plant.' },
      { id: 'seed', name: 'Seed', at: [400, 640], text: 'The two cotyledons inside feed the growing root.' },
      { id: 'coat', name: 'Seed coat', at: [440, 400], text: 'The thin brown skin round the seed.' },
    ],
  }),
  slide('capsella', {
    title: 'A tiny seed', mag: 'microscope', note: 'A seed of shepherd’s purse, a small wild plant, seen through a microscope against a dark background.',
    about: 'The seed is still joined to the green fruit it grew in. The microscope shows only its outside.',
    labels: [
      { id: 'seed', name: 'Seed', at: [470, 750], text: 'It grew from an ovule inside the fruit.' },
      { id: 'coat', name: 'Seed coat', at: [720, 420], text: 'Its surface has a fine net-like pattern.' },
      { id: 'stalk', name: 'Seed stalk', beyond: true, at: [1330, 235], text: 'A tiny stalk that joins the seed to the fruit (funicle).' },
      { id: 'fruit', name: 'Part of the fruit', at: [1290, 850], text: 'The green tissue that carried the seed.' },
    ],
  }),
];

/* ---------- sprouting: the seven stages on one photograph ---------- */
export interface StagePhoto {
  /** The part of the photo that shows this stage: left, top, width, height, in picture pixels. */
  box: [number, number, number, number];
  marks: { name: string; at: [number, number] }[];
}
export const STAGES: StagePhoto[] = [
  { box: [78, 570, 222, 195], marks: [{ name: 'Seed', at: [189, 605] }] },
  { box: [278, 562, 195, 210], marks: [{ name: 'Radicle', at: [372, 740] }] },
  { box: [462, 530, 220, 565], marks: [{ name: 'Cotyledons', at: [520, 645] }, { name: 'Root', at: [638, 805] }] },
  { box: [655, 425, 252, 745], marks: [{ name: 'Cotyledons', at: [705, 595] }, { name: 'Shoot', at: [848, 690] }, { name: 'Root', at: [735, 965] }] },
  { box: [862, 348, 236, 828], marks: [{ name: 'Young leaf', at: [925, 445] }, { name: 'Shoot', at: [1050, 650] }, { name: 'Root', at: [935, 985] }] },
  { box: [1062, 202, 280, 1083], marks: [{ name: 'Young leaves', at: [1135, 345] }, { name: 'Cotyledons', at: [1125, 515] }, { name: 'Root', at: [1285, 1040] }] },
  { box: [1293, 150, 507, 1135], marks: [{ name: 'Leaves', at: [1420, 325] }, { name: 'Cotyledon', at: [1380, 490] }, { name: 'Roots', at: [1700, 800] }] },
];
export const BREATHES = 'A germinating seed breathes (respires) and gives out carbon dioxide.';

/* ---------- fruit and travel ---------- */
export interface View { id: Photo; tab: string; title: string; note: string; alt: string; about: string[]; labels: Label[] }
/** What turns into what after fertilisation. */
export const BECOMES: [string, string][] = [
  ['Zygote', 'young plant (embryo)'],
  ['Ovule', 'seed'],
  ['Ovary', 'fruit'],
];
const SCATTER = 'Carrying seeds away from the parent plant is called seed dispersal.';
export const VIEWS: View[] = [
  {
    id: 'pod', tab: 'Pea pod', title: 'A fruit with seeds', note: 'A pea pod opened. The pod is a fruit.', alt: 'An opened green pea pod holding a row of eight peas',
    about: ['The pod grew from the ovary of a pea flower. Each pea grew from one ovule.'],
    labels: [
      { id: 'pod', name: 'Pod (fruit)', at: [423, 352], text: 'The ripened ovary of the flower.' },
      { id: 'pea', name: 'Pea (seed)', at: [700, 265], text: 'A ripened ovule with a tough coat. A young plant is inside.' },
      { id: 'flower', name: 'Flower remains', at: [172, 142], text: 'Dried bits of the flower are still on the end of the pod.' },
    ],
  },
  {
    id: 'wind', tab: 'Wind', title: 'Carried by wind', note: 'Dandelion seeds being blown off the head.', alt: 'A dandelion head with fluffy parachutes drifting away',
    about: [SCATTER, 'A light tuft of hairs lets the wind carry a dandelion seed.'],
    labels: [
      { id: 'tuft', name: 'Hairy tuft', at: [1190, 122], text: 'Fine hairs that catch the wind, like a parachute.' },
      { id: 'seed', name: 'Seed part', beyond: true, at: [978, 398], text: 'The small brown body holds one seed. Strictly, it is a tiny dry fruit.' },
      { id: 'head', name: 'Flower head', at: [462, 488], text: 'The seeds sat here before the wind pulled them away.' },
    ],
  },
  {
    id: 'burr', tab: 'Animals', title: 'Carried by animals', note: 'A burr caught in a dog’s fur.', alt: 'A long-haired dog with a small green spiky burr stuck near its ear',
    about: [SCATTER, 'Burrs cling to fur. The animal carries them off and they drop somewhere else.'],
    labels: [
      { id: 'burr', name: 'Burr', at: [292, 515], text: 'A spiky cluster holding seeds, stuck in the hair.' },
      { id: 'fur', name: 'Fur', at: [740, 1030], text: 'Long hair gives the spikes something to catch.' },
    ],
  },
  {
    id: 'coconut', tab: 'Water', title: 'Carried by water', note: 'A coconut sprouting on a black sand beach. How it got there was not recorded.', alt: 'A coconut lying on black sand with a young green shoot',
    about: [SCATTER, 'Coconuts can float, so water can carry them to a new shore.'],
    labels: [
      { id: 'husk', name: 'Coconut', at: [390, 1020], text: 'The thick covering round the seed helps it float.' },
      { id: 'shoot', name: 'Young plant', at: [585, 420], text: 'The seed inside has germinated.' },
    ],
  },
];

/* ---------- quiz ---------- */
const ask = (id: Photo, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ ...image(id), note, ...question });
export const QUIZ: Question[] = [
  ask('gram', 'A gram seed that has sprouted.', { q: 'What is the marked white part?', mark: [1220, 405], options: ['Plumule', 'Radicle', 'Cotyledon', 'Seed coat'], answer: 1, why: 'The radicle, the young root, comes out of the seed first.', page: 'seed' }),
  ask('peanut', 'An opened peanut seed.', { q: 'What do the marked tiny leaves belong to?', mark: [1000, 470], options: ['The plumule, the young shoot', 'The radicle, the young root', 'The seed coat', 'The fruit'], answer: 0, why: 'The plumule is the young shoot with its first leaves.', page: 'photos' }),
  ask('peanut', 'An opened peanut seed.', { q: 'What does the marked thick half hold for the young plant?', mark: [270, 620], options: ['Soil', 'Pollen', 'Stored food', 'Flowers'], answer: 2, why: 'The cotyledons hold stored food for the young plant.', page: 'seed' }),
  ask('stages', 'Bean seeds at different stages.', { q: 'What does a seed need to germinate?', options: ['Only water', 'Soil and bright sunlight', 'Cold and darkness', 'Water, air and suitable warmth'], answer: 3, why: 'A seed needs water, air and a suitable temperature.', page: 'sprout' }),
  ask('gram', 'A germinating seed.', { q: 'Which gas does a germinating seed give out as it respires?', options: ['Hydrogen', 'Carbon dioxide', 'Nitrogen', 'Helium'], answer: 1, why: 'Germinating seeds respire and give out carbon dioxide.', page: 'sprout' }),
  ask('pod', 'An opened pea pod.', { q: 'After fertilisation, which part of the flower became this pod?', options: ['Ovule', 'Petal', 'Ovary', 'Stamen'], answer: 2, why: 'The ovary ripens into the fruit. Each ovule inside becomes a seed.', page: 'travel' }),
  ask('wind', 'A dandelion.', { q: 'How are these seeds mainly carried away?', options: ['By wind', 'By water', 'In fur', 'They stay on the plant'], answer: 0, why: 'The hairy tufts catch the wind.', page: 'travel' }),
  ask('burr', 'A dog after a walk.', { q: 'The marked burr is stuck in the fur. What is this an example of?', mark: [292, 515], options: ['Germination', 'Fertilisation', 'Respiration', 'Seed dispersal by an animal'], answer: 3, why: 'The animal carries the seeds away from the parent plant.', page: 'travel' }),
];

/* ---------- credits ---------- */
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
export const CREDITS: Credit[] = [
  { id: 'peanut', what: 'Peanut plumule and radicle (resized)', by: 'Ivar Leidus', licence: 'CC BY-SA 4.0', url: commons('Peanut plumule and radicle.jpg') },
  { id: 'broadbean', what: 'Vicia faba seed (resized)', by: 'Sarefo', licence: 'CC BY-SA 4.0', url: commons('Vicia.faba.seed.jpg') },
  { id: 'gram', what: 'Sprouted chickpea (resized)', by: 'Navaneeth Krishnan S', licence: 'CC BY-SA 3.0', url: commons('Sprouted chickpea.jpg') },
  { id: 'capsella', what: 'Capsella bursa-pastoris seed, dark field micrograph (resized)', by: 'Sylwiaxak', licence: 'CC BY 4.0', url: commons('Capsella bursa-pastoris - seed - dark field microscopic photo.jpg') },
  { id: 'stages', what: 'Navy bean seed to seedling germination (resized; shown in parts)', by: 'B. Domangue', licence: 'CC BY-SA 4.0', url: commons('Navy Bean Seed to Seedling Germination.jpg') },
  { id: 'pod', what: 'Green pea pod opened (cropped, resized)', by: 'Sokolikmawwer0', licence: 'CC BY-SA 3.0', url: commons('Green pea pod opened.jpg') },
  { id: 'wind', what: 'Dandelion in the wind (one picture cut from the collage, resized)', by: 'Buba NS', licence: 'CC BY-SA 4.0', url: commons('Dandelion in the wind.jpg') },
  { id: 'burr', what: 'Dog and burdocks, Dornbirn (cropped, resized)', by: 'Asurnipal', licence: 'CC BY-SA 4.0', url: commons('Dornbirn-Dog and burdocks-02ASD.jpg') },
  { id: 'coconut', what: 'Coconut germinating on black sand beach, Hawaii (resized)', by: 'Wmpearl', licence: 'Public domain', url: commons('Coconut germinating on Black Sand Beach, Island of Hawaii.JPG') },
];

export const content: LessonContent = { name: 'The Seed', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
