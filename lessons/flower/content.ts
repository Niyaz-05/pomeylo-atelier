/**
 * Words, labels and pictures for the Flower lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md, section 9. Items for a teacher: NOTES.md.
 */
import type { CompareView, Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';
import type { CodePart } from '../../src/engine/three/CodeStage';

export const PAGES: PageInfo[] = [
  { id: 'flower', label: 'Flower', icon: 'parts', title: 'Inside a flower', goal: 'By the end you can name the parts of a flower.' },
  { id: 'microscope', label: 'Photos', icon: 'microscope', title: 'Real flowers and pollen', goal: 'By the end you can find flower parts on real photos.' },
  { id: 'seed', label: 'Seed', icon: 'works', title: 'Pollination to seed', goal: 'By the end you can say how pollen leads to seeds.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Flowers and pollen carriers', goal: 'By the end you can tell flower types and carriers apart.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const SIZE = {
  hibiscus: [1500, 1063], 'hibiscus-close': [900, 1157], 'cut-flower': [1000, 1437], ovary: [1500, 860], pollen: [1500, 860],
  tube: [1500, 860], bees: [1200, 1029], maize: [1200, 902], 'papaya-male': [1000, 1115],
} as const satisfies Record<string, readonly [number, number]>;
export type Photo = keyof typeof SIZE;
export const image = (name: Photo) => ({ image: `/img/${name}.webp`, size: [...SIZE[name]] as [number, number] });
const real = (name: Photo, at: [number, number], from: string, span: number) => ({ ...image(name), at, from, span });

/* ---------- the parts of the model, in the order of their numbers: outside to inside ---------- */
export const PARTS: CodePart[] = [
  { id: 'sepal', name: 'Sepal', text: 'The sepals are the outermost parts, below the petals. Here, as in many flowers, they are green.', real: real('cut-flower', [775, 800], 'wild tobacco', 330) },
  { id: 'petal', name: 'Petal', text: 'The petals lie inside the sepals. In many flowers they are large and brightly coloured.', real: real('hibiscus', [660, 310], 'hibiscus', 490) },
  { id: 'stamen', name: 'Stamen', text: 'A male part of the flower. Each stamen is a thin stalk with an anther on top.', real: real('hibiscus', [880, 650], 'hibiscus stamens', 310) },
  { id: 'anther', name: 'Anther', text: 'The top of a stamen. It makes the pollen grains.', real: real('cut-flower', [462, 480], 'wild tobacco', 200) },
  { id: 'stigma', name: 'Stigma', text: 'The sticky top of the female part (pistil). Pollen lands here.', real: real('hibiscus', [985, 710], 'hibiscus: five stigmas', 200) },
  { id: 'style', name: 'Style', text: 'The stalk of the pistil. It joins the stigma to the ovary.', real: real('cut-flower', [525, 720], 'wild tobacco', 330) },
  { id: 'ovary', name: 'Ovary', text: 'The swollen base of the pistil, with the ovules inside. After fertilisation it becomes the fruit.', real: real('cut-flower', [548, 1180], 'wild tobacco, not cut open', 420) },
  { id: 'ovule', name: 'Ovule', text: 'Inside the ovary. Each ovule has an egg cell. After fertilisation it becomes a seed.', real: real('ovary', [880, 330], 'tulip ovary, cut across', 700) },
];
export const MODEL_NOTE = 'A model of a flower cut in half, not a photo. Numbers of parts differ between flowers.';
export const ABOUT = {
  what: 'The flower holds the parts that a flowering plant uses to reproduce.',
  male: 'Stamens are the male parts. The female part, the pistil, is made of the stigma, style and ovary.',
  both: 'A flower with both stamens and pistil is bisexual, like hibiscus. A flower with only one of them is unisexual, like papaya.',
};

/* ---------- real photos ---------- */
const slide = (id: Photo, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, ...image(id), ...s });
export const SLIDES: Slide[] = [
  slide('hibiscus', {
    title: 'Hibiscus', mag: 'photo', note: 'A hibiscus seen from the side. Its sepals are mostly hidden behind the petals.',
    about: 'A bisexual flower: it has both stamens and pistil. In hibiscus the stalks of the stamens join into a tube around the style.',
    labels: [
      { id: 'petal', name: 'Petal', at: [658, 217], text: 'One of the large red petals.' },
      { id: 'anthers', name: 'Anthers', at: [887, 693], text: 'The small yellow heads that make pollen.' },
      { id: 'stigma', name: 'Stigma', at: [1000, 718], text: 'The dark red knobs at the very tip. Pollen lands here.' },
      { id: 'column', name: 'Central tube', beyond: true, at: [696, 558], text: 'Joined stamen stalks form a tube, with the style running inside it.' },
      { id: 'bud', name: 'Flower bud', at: [300, 193], text: 'A flower that has not opened yet.' },
    ],
  }),
  slide('cut-flower', {
    title: 'Cut flower', mag: 'photo', note: 'A wild tobacco flower cut lengthwise. The ovary is whole, so its ovules do not show.',
    about: 'Cutting a flower lengthwise shows the parts from the sepals outside to the pistil in the middle.', scale: { px: 310, text: '5 mm' },
    labels: [
      { id: 'sepal', name: 'Sepal', at: [775, 760], text: 'The green, hairy outer part.' },
      { id: 'petal', name: 'Petals', at: [265, 190], text: 'Pale yellow. In this flower they are joined into a tube.' },
      { id: 'anther', name: 'Anther', at: [447, 500], text: 'The yellow head of a stamen.' },
      { id: 'stigma', name: 'Stigma', at: [510, 410], text: 'The dark tip of the pistil.' },
      { id: 'style', name: 'Style', at: [545, 860], text: 'The long stalk under the stigma.' },
      { id: 'ovary', name: 'Ovary', at: [535, 1150], text: 'The swollen base of the pistil. The ovules are inside.' },
    ],
  }),
  slide('ovary', {
    title: 'Ovary slice', mag: 'light view', note: 'A thin slice across a tulip ovary. The colours and raised look come from the microscope method (DIC).',
    about: 'The ovary has spaces inside it, and the ovules lie in those spaces. Two spaces show here.', scale: { px: 350, text: '0.5 mm' },
    labels: [
      { id: 'wall', name: 'Ovary wall', at: [200, 235], text: 'The cells around the spaces. The ovary becomes the fruit.' },
      { id: 'space', name: 'Space inside', at: [572, 300], text: 'A hollow in the ovary that holds an ovule.' },
      { id: 'ovule', name: 'Ovule', at: [905, 300], text: 'This can become a seed after fertilisation.' },
      { id: 'second', name: 'Second ovule', at: [560, 690], text: 'Another ovule, in the other space.' },
    ],
  }),
  slide('pollen', {
    title: 'Pollen', mag: 'light view', note: 'Pollen grains of hazel, a plant, in a drop of liquid.',
    about: 'Pollen grains are made in the anthers. Each one is far too small to see clearly without a microscope.', scale: { px: 350, text: '50 µm (a twentieth of a millimetre)' },
    labels: [
      { id: 'grain', name: 'One pollen grain', at: [708, 420], text: 'A single grain with a clear outer coat.' },
      { id: 'another', name: 'Another grain', at: [1115, 610], text: 'Grains from one plant look much alike.' },
      { id: 'third', name: 'A third grain', at: [230, 665], text: 'Anthers make pollen in large numbers.' },
    ],
  }),
  slide('tube', {
    title: 'Pollen tube', mag: 'light view', note: 'Pollen grains growing tubes on a slide, stained to show them. The kind of plant was not recorded.',
    about: 'On a stigma, a pollen grain grows a tube like this down the style towards an ovule.', scale: { px: 177, text: '10 µm (a hundredth of a millimetre)' },
    labels: [
      { id: 'tube', name: 'Pollen tube', at: [985, 668], text: 'The long thin tube that has grown out.' },
      { id: 'grains', name: 'Pollen grains', at: [618, 55], text: 'Rounded, darkly stained bodies.' },
      { id: 'thin', name: 'Another tube', at: [640, 245], text: 'More than one grain is growing here.' },
    ],
  }),
];

/* ---------- compare ---------- */
export const COMPARE: CompareView[] = [
  {
    id: 'sexes', title: 'One or both', heads: ['Hibiscus', 'Male papaya'],
    left: { name: 'Hibiscus', ...image('hibiscus-close'), marks: [{ name: 'Anthers', at: [640, 700] }, { name: 'Stigma', at: [765, 860] }] },
    right: { name: 'Male papaya flower', ...image('papaya-male'), marks: [{ name: 'Open flower', at: [625, 262] }, { name: 'Buds', at: [250, 975] }] },
    note: 'Two real photos. A female papaya flower, with a pistil and no stamens, is not pictured.',
    rows: [
      { what: 'Stamens', a: 'Yes', b: 'Yes' },
      { what: 'Pistil', a: 'Yes', b: 'No' },
      { what: 'Called', a: 'Bisexual', b: 'Unisexual' },
    ],
  },
  {
    id: 'carriers', title: 'Pollen carriers', heads: ['Insects', 'Wind'],
    left: { name: 'Bees on a sunflower', ...image('bees'), marks: [{ name: 'Pollen on a bee', at: [645, 575] }] },
    right: { name: 'Maize anthers', ...image('maize'), marks: [{ name: 'Anthers', at: [600, 430] }] },
    note: 'Animals, wind and water can all carry pollen.',
    rows: [
      { what: 'Carrier', a: 'Animals, here bees', b: 'Moving air' },
      { what: 'Seen here', a: 'Yellow pollen stuck to a bee', b: 'Anthers hanging out in the open' },
      { what: 'Flowers', a: 'Often bright, which draws insects', b: 'Often small and dull', beyond: true },
      { what: 'Pollen', a: 'Often sticky', b: 'Light, made in huge amounts', beyond: true },
    ],
  },
];

/* ---------- quiz ---------- */
const ask = (id: Photo, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ ...image(id), note, ...question });
export const QUIZ: Question[] = [
  ask('hibiscus', 'A hibiscus flower.', { q: 'What do the marked yellow heads make?', mark: [894, 679], options: ['Seeds', 'Ovules', 'Pollen grains', 'Petals'], answer: 2, why: 'They are anthers, and anthers make pollen grains.', page: 'flower' }),
  ask('cut-flower', 'A flower cut lengthwise.', { q: 'Which part is the dark knob in the circle?', view: [260, 180, 500, 500], mark: [508, 412], options: ['Stigma', 'Ovary', 'Sepal', 'Anther'], answer: 0, why: 'The sticky top of the pistil is the stigma.', page: 'flower' }),
  ask('cut-flower', 'A flower cut lengthwise.', { q: 'What does the marked part become after fertilisation?', mark: [540, 1170], options: ['A seed', 'A fruit', 'A petal', 'A pollen grain'], answer: 1, why: 'The marked part is the ovary, which becomes the fruit.', page: 'seed' }),
  ask('ovary', 'A slice across an ovary, under a microscope.', { q: 'The marked ovule can become which of these?', mark: [880, 320], options: ['A fruit', 'A stamen', 'A sepal', 'A seed'], answer: 3, why: 'After fertilisation an ovule becomes a seed.', page: 'seed' }),
  ask('papaya-male', 'A male papaya flower.', { q: 'A flower with only stamens, or only a pistil, is called…', options: ['Bisexual', 'Fertilised', 'Unisexual', 'A fruit'], answer: 2, why: 'Such a flower is unisexual. Papaya is an example.', page: 'compare' }),
  ask('pollen', 'Pollen grains under a microscope.', { q: 'What is the moving of pollen from anther to stigma called?', options: ['Fertilisation', 'Pollination', 'Germination', 'Respiration'], answer: 1, why: 'Moving pollen from an anther to a stigma is pollination.', page: 'seed' }),
  ask('tube', 'Pollen grains growing tubes.', { q: 'On a flower, where does a pollen tube grow?', options: ['Down the style to an ovule', 'Up into the air', 'Into a petal', 'Down into the anther'], answer: 0, why: 'The tube grows from the stigma down the style to an ovule in the ovary.', page: 'seed' }),
  ask('bees', 'Bees on a sunflower.', { q: 'Pollen goes to a flower on another plant of the same kind. This is…', options: ['Self-pollination', 'Fertilisation', 'Seed formation', 'Cross-pollination'], answer: 3, why: 'Pollen moving between two plants is cross-pollination.', page: 'seed' }),
];

/* ---------- credits ---------- */
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
const credit = (id: string, file: string, what: string, by: string, licence: string): Credit => ({ id, what, by, licence, url: commons(file) });
const HIBISCUS = 'Hibiscus rosa-sinensis displaying unique flower parts.jpg';
export const CREDITS: Credit[] = [
  credit('hibiscus', HIBISCUS, 'Hibiscus rosa-sinensis displaying unique flower parts (cropped, resized)', 'Natarajanganesan', 'CC BY-SA 4.0'),
  credit('hibiscus-close', HIBISCUS, 'The same hibiscus photo, cropped closer (cropped, resized)', 'Natarajanganesan', 'CC BY-SA 4.0'),
  credit('cut-flower', 'Nicotiana rustica sl81.jpg', 'Nicotiana rustica flower cut lengthwise (scale bar cut off, resized)', 'Stefan.lefnaer', 'CC BY-SA 4.0'),
  credit('ovary', 'Ovary (botany) (255 30) Tulip; cross-section.jpg', 'Tulip ovary, cross-section (cropped, resized)', 'Doc. RNDr. Josef Reischig, CSc.', 'CC BY-SA 3.0'),
  credit('pollen', 'Pollen grains (251 20) Pollen grains of common hazel (Corylus avellana); total preparation.jpg', 'Pollen grains of common hazel (cropped, resized)', 'Doc. RNDr. Josef Reischig, CSc.', 'CC BY-SA 3.0'),
  credit('tube', 'Germination of pollen (255 27) Total preparation (pollen tube visible).jpg', 'Germinating pollen with pollen tubes (cropped, resized)', 'Doc. RNDr. Josef Reischig, CSc.', 'CC BY-SA 3.0'),
  credit('bees', 'Pollen covered Honeybee on Sunflower.jpg', 'Pollen covered honeybee on sunflower (cropped, resized)', 'IdahoSpudNut', 'CC BY-SA 4.0'),
  credit('maize', 'Zea mays stamens (1).jpg', 'Maize stamens (resized)', 'Rasbak', 'CC BY-SA 3.0'),
  credit('papaya-male', 'Starr-170224-0003-Carica papaya-male flowers-Hawea Pl Olinda-Maui (33340656996).jpg', 'Male papaya flowers, Maui (cropped, resized)', 'Forest and Kim Starr', 'CC BY 3.0 US'),
];

/** Real photos shown beside the model while pollination runs. */
export type StepPhoto = 'pollen' | 'tube' | 'ovary';
export const STEP_PHOTOS: Record<StepPhoto, string> = { pollen: 'Real pollen', tube: 'Real pollen tubes', ovary: 'Real ovary slice' };

export const content: LessonContent = { name: 'The Flower', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
