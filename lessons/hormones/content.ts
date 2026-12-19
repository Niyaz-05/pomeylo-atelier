/**
 * Words, labels and parts for the Hormones lesson. Facts: docs/SYLLABUS.md (section 23).
 * Items for a teacher: NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { Credit, Label, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';

export const PAGES: PageInfo[] = [
  { id: 'glands', label: 'Glands', icon: 'parts', title: 'Hormone glands', goal: 'By the end you can name glands and their hormones.' },
  { id: 'sugar', label: 'Blood sugar', short: 'Sugar', icon: 'works', title: 'Insulin and feedback', goal: 'By the end you can explain how feedback steadies sugar.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real gland tissue', goal: 'By the end you can tell four glands apart on photos.' },
  { id: 'care', label: 'Real life', short: 'Life', icon: 'compare', title: 'Hormones and health', goal: 'By the end you can link hormones to health.' },
  { id: 'plants', label: 'Plants', icon: 'layers', title: 'Plant hormones', goal: 'By the end you can say what four plant hormones do.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export type PhotoName = 'islet' | 'thyroid' | 'adrenal' | 'pituitary' | 'salt' | 'meter' | 'pen' | 'plant';
export const SIZES: Record<PhotoName, [number, number]> = {
  islet: [1600, 902], thyroid: [1600, 902], adrenal: [1600, 995], pituitary: [1600, 1197], salt: [800, 1371], meter: [1600, 1200], pen: [1600, 520], plant: [700, 700],
};
export const image = (name: PhotoName) => `/img/${name}.webp`;
const photo = (name: PhotoName, at: [number, number], from: string, span: number) => ({ image: image(name), size: SIZES[name], at, from, span });

export type GlandId = 'pituitary' | 'thyroid' | 'adrenal' | 'pancreas' | 'gonads' | 'hypothalamus' | 'pineal' | 'thymus';
export interface Gland {
  id: GlandId; name: string; text: string; beyond?: boolean;
  /** Mesh names in body.glb; none for glands that are not drawn. */
  nodes: string[];
  real?: ReturnType<typeof photo>;
}
export const GLANDS: Gland[] = [
  { id: 'pituitary', name: 'Pituitary', nodes: ['pituitary'], real: photo('pituitary', [800, 600], 'pituitary tissue', 800), text: 'Under the brain. Makes growth hormone; too little in childhood causes dwarfism.' },
  { id: 'thyroid', name: 'Thyroid', nodes: ['thyroid'], real: photo('thyroid', [800, 450], 'thyroid tissue', 800), text: 'In the neck. Uses iodine to make thyroxine, which controls metabolism (body chemistry).' },
  { id: 'adrenal', name: 'Adrenals', nodes: ['adrenal-left', 'adrenal-right'], real: photo('adrenal', [560, 420], 'adrenal tissue', 900), text: 'One above each kidney. Their adrenaline prepares the body for fight or flight.' },
  { id: 'pancreas', name: 'Pancreas', nodes: ['pancreas'], real: photo('islet', [600, 380], 'pancreas tissue', 900), text: 'Behind the stomach. Makes insulin, which controls blood sugar.' },
  { id: 'gonads', name: 'Testes, ovaries', nodes: [], text: 'Testes (male): testosterone. Ovaries (female): oestrogen. Both bring puberty changes. Not drawn.' },
  { id: 'hypothalamus', name: 'Hypothalamus', beyond: true, nodes: ['hypothalamus'], text: 'Part of the brain above the pituitary. It controls the release of hormones.' },
  { id: 'pineal', name: 'Pineal', beyond: true, nodes: ['pineal'], text: 'A tiny gland deep in the brain. It makes melatonin, linked to sleep.' },
  { id: 'thymus', name: 'Thymus', beyond: true, nodes: ['thymus'], text: 'In the chest, in front of the heart. Large in children; it shrinks later.' },
];
export const BODY_NOTE = 'A 3D model from body scan data (thyroid modelled), with added colours. Drag to turn.';
export const ABOUT = 'Hormones are chemical messengers. Endocrine glands release them straight into the blood. They are slower than nerves, but can reach all cells.';
export const FEEDBACK = 'Hormone amounts are controlled by feedback.';

export const FRIGHT_PARTS = [
  { id: 'adrenals', name: 'Adrenals', text: 'Release adrenaline into the blood.' },
  { id: 'heart', name: 'Heart', text: 'Beats faster.' },
  { id: 'breathing', name: 'Breathing', text: 'Gets faster.' },
  { id: 'muscles', name: 'Muscles', text: 'Get more blood.' },
  { id: 'skin', name: 'Skin', text: 'Gets less blood.' },
];
export const FRIGHT_NOTE = 'A model. Gold beads stand for adrenaline; paths and speed are simplified.';

export const SUGAR_NOTE = 'A model: made-up amounts and times. Real doses are set by a doctor.';
export type SugarPart = 'pancreas' | 'insulin' | 'sugar' | 'blood' | 'cells';
export const SUGAR_PARTS: { id: SugarPart; name: string; text: string; real?: ReturnType<typeof photo> }[] = [
  { id: 'pancreas', name: 'Pancreas', text: 'Releases more insulin when sugar rises. The pale patch stands for the cells that make it.', real: photo('islet', [600, 380], 'pancreas tissue', 900) },
  { id: 'insulin', name: 'Insulin', text: 'Violet beads: a hormone that lowers blood sugar.' },
  { id: 'sugar', name: 'Sugar', text: 'White grains: sugar (glucose) carried in the blood.' },
  { id: 'blood', name: 'Red cells', text: 'Red blood cells flowing along the vessel.' },
  { id: 'cells', name: 'Body cells', text: 'Such as liver and muscle cells. With insulin they take in sugar.' },
];

const slide = (id: PhotoName, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: image(id), size: SIZES[id], ...s });
export const SLIDES: Slide[] = [
  slide('islet', {
    title: 'Pancreas', mag: '×200', note: 'A thin, dyed slice of human pancreas.',
    about: 'Most of the pancreas makes digestive juice. Small pale patches of cells make hormones such as insulin.',
    labels: [
      { id: 'islet', name: 'Pale patch', at: [600, 370], text: 'A cluster of hormone-making cells (an islet). Insulin is made here.' },
      { id: 'juice', name: 'Dark cells', at: [200, 190], text: 'These cells make digestive juice, not insulin.' },
      { id: 'gap', name: 'White strip', beyond: true, at: [1262, 560], text: 'A band between groups of cells, with little tissue in it.' },
    ],
  }),
  slide('thyroid', {
    title: 'Thyroid', mag: '×100', note: 'A thin, dyed slice of human thyroid.',
    about: 'The thyroid is made of many round pockets. Thyroxine is made here, using iodine.',
    labels: [
      { id: 'store', name: 'Pink store', beyond: true, at: [1230, 270], text: 'Jelly-like material inside a pocket, where the hormone is stored.' },
      { id: 'wall', name: 'Pocket wall', beyond: true, at: [1120, 520], text: 'A ring of small cells round each pocket (follicle).' },
      { id: 'between', name: 'Between pockets', at: [800, 560], text: 'Small cells lie between the pockets.' },
    ],
  }),
  slide('adrenal', {
    title: 'Adrenal', mag: 'Low power', note: 'Part of an adrenal gland, sliced and dyed. The magnification was not recorded.',
    about: 'The gland has an outer layer and a middle. Adrenaline comes from the middle part.',
    labels: [
      { id: 'cover', name: 'Outer cover', at: [110, 330], text: 'A thin covering round the gland.' },
      { id: 'cortex', name: 'Outer layer', beyond: true, at: [620, 180], text: 'The cortex: it makes other hormones, not adrenaline.' },
      { id: 'medulla', name: 'Middle', beyond: true, at: [950, 420], text: 'The medulla, where adrenaline is made.' },
    ],
  }),
  slide('pituitary', {
    title: 'Pituitary', mag: 'High power', note: 'Cells of the front part of a pituitary, dyed. The magnification was not recorded.',
    about: 'The cells take up the dyes differently. Different cells make different hormones; one of them is growth hormone.',
    labels: [
      { id: 'pink', name: 'Pink cell', beyond: true, at: [330, 275], text: 'One kind of hormone-making cell. Growth hormone cells stain pink like this.' },
      { id: 'blue', name: 'Blue-violet cell', beyond: true, at: [850, 560], text: 'Another kind of hormone-making cell.' },
      { id: 'blood', name: 'Red blood cells', at: [490, 370], text: 'Blood runs close to the cells and carries hormones away.' },
    ],
  }),
];

export interface Care { id: 'salt' | 'meter' | 'pen'; title: string; note: string; about: string; labels: Label[] }
export const CARE: Care[] = [
  {
    id: 'salt', title: 'Iodine', note: 'A pack of iodised salt: salt with iodine added.',
    about: 'The thyroid needs iodine to make thyroxine. Lack of iodine can cause goitre, a swelling of the thyroid in the neck.',
    labels: [{ id: 'iodised', name: 'Iodised', at: [354, 876], text: 'This word tells you that iodine has been added to the salt.' }],
  },
  {
    id: 'meter', title: 'Testing', note: 'A blood sugar meter and a drop of blood from a finger.',
    about: 'A shortage of insulin is linked to diabetes. A meter helps a person with diabetes check their blood sugar.',
    labels: [
      { id: 'drop', name: 'Drop of blood', at: [172, 570], text: 'A tiny drop from a fingertip.' },
      { id: 'strip', name: 'Test strip', at: [390, 598], text: 'The blood goes onto the strip, which sits in the meter.' },
      { id: 'reading', name: 'Reading', at: [852, 578], text: 'This meter shows 5.3, in units called mmol/L.' },
    ],
  },
  {
    id: 'pen', title: 'Insulin', note: 'A pen that holds insulin. A needle is fitted before use.',
    about: 'Some people with diabetes need to take insulin. A doctor decides how much and when.',
    labels: [
      { id: 'label', name: 'Label', at: [954, 237], text: 'It names the insulin inside.' },
      { id: 'dial', name: 'Dose window', at: [1318, 252], text: 'Shows the dose that has been set.' },
      { id: 'button', name: 'End button', at: [1422, 237], text: 'The end of the pen, used to set and give the dose.' },
    ],
  },
];

export const PLANT_NOTE = 'A model, not a real plant. One hormone at a time; amounts are not real.';

const ask = (name: PhotoName, note: string, q: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: image(name), size: SIZES[name], note, ...q });
export const QUIZ: Question[] = [
  ask('islet', 'A slice of pancreas.', { q: 'Which hormone is made in the marked pale patch?', mark: [600, 370], options: ['Insulin', 'Adrenaline', 'Thyroxine', 'Oestrogen'], answer: 0, why: 'The pancreas makes insulin, which controls blood sugar.', page: 'microscope' }),
  ask('adrenal', 'A slice of adrenal gland.', { q: 'What does adrenaline do when you are frightened?', options: ['Slows the heart', 'Makes the heart beat faster', 'Stops breathing', 'Starts digestion'], answer: 1, why: 'Adrenaline prepares for fight or flight: faster heart and breathing, more blood to muscles.', page: 'glands' }),
  ask('salt', 'Iodised salt.', { q: 'Which gland needs iodine to make its hormone?', options: ['Pancreas', 'Pituitary', 'Thyroid', 'Adrenal'], answer: 2, why: 'The thyroid needs iodine to make thyroxine. Lack of iodine can cause goitre.', page: 'care' }),
  ask('meter', 'A blood sugar check.', { q: 'Blood sugar rises after a meal. What does a healthy pancreas do?', options: ['Releases less insulin', 'Releases adrenaline', 'Does nothing', 'Releases more insulin'], answer: 3, why: 'More insulin lowers the sugar. As it falls, less insulin is released. This is feedback.', page: 'sugar' }),
  ask('pituitary', 'Cells of the pituitary.', { q: 'Too little growth hormone in childhood can cause what?', options: ['Dwarfism', 'Goitre', 'Diabetes', 'Wilting'], answer: 0, why: 'The pituitary makes growth hormone; too little in childhood causes dwarfism.', page: 'glands' }),
  ask('thyroid', 'A slice of thyroid.', { q: 'How do hormones travel from a gland round the body?', options: ['Along nerves', 'In the blood', 'Through the food pipe', 'Through the air'], answer: 1, why: 'Endocrine glands release hormones straight into the blood.', page: 'glands' }),
  ask('plant', 'A model of a plant with drooping leaves.', { q: 'Which plant hormone slows growth and causes wilting?', options: ['Auxin', 'Gibberellin', 'Abscisic acid', 'Cytokinin'], answer: 2, why: 'Abscisic acid slows growth and causes wilting.', page: 'plants' }),
  ask('plant', 'A model of a plant.', { q: 'Which plant hormone promotes cell division?', options: ['Abscisic acid', 'Insulin', 'Thyroxine', 'Cytokinin'], answer: 3, why: 'Cytokinins promote cell division. Auxins and gibberellins aid growth.', page: 'plants' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURI(file.replaceAll(' ', '_'))}`;
const credit = (id: string, what: string, by: string, licence: string, file: string, change = 'resized'): Credit => ({ id, what: `${what} (${change})`, by: `${by}, Wikimedia Commons`, licence, url: commons(file) });
const BCC = 'Berkshire Community College Bioscience Image Library';
export const CREDITS: Credit[] = [
  credit('islet', 'Islets of Langerhans in human pancreas', BCC, 'CC0', 'Large Encapsulated Islets of Langerhans in Human Pancreas (47673151642).jpg'),
  credit('thyroid', 'Follicles of the human thyroid', BCC, 'CC0', 'Scalloped Colloid in Follicles of the Human Thyroid Gland (47435785862).jpg'),
  credit('adrenal', 'Adrenal gland', 'Jpogi', 'Public domain', 'Adrenal gland (cortex).JPG', 'cropped and resized'),
  credit('pituitary', 'Front part of the pituitary', 'Mikael Häggström, M.D.', 'CC0', 'Histology of pars distalis of the anterior pituitary with chromophobes, basophils, and acidophils.jpg'),
  credit('salt', 'Coles Smartbuy iodised salt', 'Printpost', 'CC BY-SA 3.0', 'Coles Smartbuy Salt.jpg'),
  credit('meter', 'Blood glucose meter', 'Roy Zuo', 'CC BY-SA 4.0', '(20250417) Blood glucose meter 09.jpg'),
  credit('pen', 'Insulin pen', 'Wesalius', 'CC BY 4.0', 'Insulin analog 100 IU-1ml pen white background.jpg'),
  { id: 'body', what: 'BodyParts3D 4.0: body and organs (chosen, simplified, front of pelvis smoothed, coloured)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'thyroid-model', what: 'Thyroid shape, modelled in the Endocrine lab round the 3D Reference Organ Set airway (resized and moved)', by: 'Kristen Browne, Heidi Schlehlein and HuBMAP contributors (airway)', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM352.BTSQ.586' },
];

export const content: LessonContent = { name: 'Hormones', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
