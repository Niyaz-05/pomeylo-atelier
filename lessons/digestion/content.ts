/**
 * Words, labels and parts for the Digestion lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md, section 14. Items for a teacher: NOTES.md.
 */
import type { CompareView, Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'organs', label: 'Organs', icon: 'parts', title: 'The food tube and its helpers', goal: 'By the end you can name the parts of the food tube and its helper organs.' },
  { id: 'journey', label: 'Follow food', short: 'Food', icon: 'works', title: 'Follow the food', goal: 'By the end you can say what happens to food from mouth to anus.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Digestion close up', goal: 'By the end you can spot villi and the cells that make juices.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Other ways to feed', goal: 'By the end you can say how some animals handle food differently.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

/* Real-tissue colours. */
const wet: Omit<TissueLook, 'color'> = { roughness: 0.45, clearcoat: 0.55, clearcoatRoughness: 0.25, sheen: 0.3, sheenColor: '#ffd9cf', rim: 0.26, ao: 0.85, mottle: 0.22 };
const pipeLook: TissueLook = { ...wet, color: '#b9655b', mottleTint: '#8f463f' };
const stomachLook: TissueLook = { ...wet, color: '#c9776b', mottleTint: '#9c4f47' };
const smallLook: TissueLook = { ...wet, color: '#d28b7c', mottleTint: '#ab5a50' };
const largeLook: TissueLook = { ...wet, color: '#bd8a70', mottleTint: '#93604c' };
const rectumLook: TissueLook = { ...wet, color: '#a5655a', mottleTint: '#7d433c' };
const liverLook: TissueLook = { ...wet, color: '#74302a', roughness: 0.36, mottleTint: '#4e1d1a' };
const gallLook: TissueLook = { ...wet, color: '#56743a', roughness: 0.3, mottleTint: '#33481f' };
const pancreasLook: TissueLook = { ...wet, color: '#d9a766', roughness: 0.55, mottle: 0.4, mottleTint: '#a87438' };

const part = (id: string, name: string, nodes: string[], look: TissueLook, text: string, extra: Partial<ModelPart> = {}): ModelPart => ({ id, name, nodes, look, text, ...extra });
const real = (image: string, size: [number, number], at: [number, number], from: string, span: number) => ({ image, size, at, from, span });

export const MODELS: Record<string, ModelData> = {
  organs: {
    url: '/models/digestive.glb', rest: 'hide',
    parts: [
      part('oesophagus', 'Food pipe (oesophagus)', ['oesophagus'], pipeLook, 'Wave-like muscle movements (peristalsis) push food down it to the stomach.'),
      part('stomach', 'Stomach', ['stomach'], stomachLook, 'Its glands release hydrochloric acid, the enzyme pepsin (for proteins) and mucus, which protects the lining.'),
      part('small', 'Small intestine', ['duodenal-bulb', 'duodenum-superior', 'duodenum-descending', 'duodenum-horizontal', 'duodenum-ascending', 'jejunum', 'ileum', 'terminal-ileum'], smallLook,
        'The longest part, about 6 m. Digestion is finished here and food is taken into the blood.', { real: real('/img/villi.webp', [1920, 1436], [880, 800], 'villi cut across', 800) }),
      part('large', 'Large intestine', ['ileocaecal-valve', 'caecum', 'ascending-colon', 'hepatic-flexure', 'transverse-colon', 'splenic-flexure', 'descending-colon', 'sigmoid-colon'], largeLook,
        'Wider but shorter, about 1.5 m. It takes back water and some salts.'),
      part('rectum', 'Rectum', ['rectum'], rectumLook, 'Stool collects here and leaves the body through the anus (egestion).'),
      part('liver', 'Liver', ['liver'], liverLook, 'It makes bile. Bile makes the food alkaline and breaks fat into tiny droplets.',
        { real: real('/img/liver.webp', [1600, 1152], [790, 580], 'liver, microscope', 900) }),
      part('pancreas', 'Pancreas', ['pancreas-*'], pancreasLook, 'Its juice has trypsin, which digests proteins, and lipase, which digests fats.'),
      part('gallbladder', 'Gall bladder', ['gallbladder', 'right-hepatic-duct', 'left-hepatic-duct', 'common-hepatic-duct', 'cystic-duct', 'common-bile-duct'], gallLook,
        'A small bag under the liver that stores bile. The thin tubes carry the bile to the small intestine.', { beyond: true }),
      part('appendix', 'Appendix', ['appendix'], { ...largeLook, color: '#c4685c' }, 'A small closed tube hanging from the start of the large intestine.', { beyond: true }),
    ],
    views: [
      { id: 'tube', label: 'Food tube', from: [0.04, 0.03, 1], list: ['oesophagus', 'stomach', 'small', 'large', 'rectum', 'appendix'], ghost: ['liver'], hide: ['gallbladder', 'pancreas'], note: 'Real human organ models, seen from the front. The liver is see-through. The mouth is on the next page.' },
      { id: 'liver', label: 'Liver', from: [0.04, 0.03, 1], list: ['liver', 'gallbladder', 'stomach', 'small'], ghost: ['stomach', 'small', 'large', 'oesophagus', 'rectum'], hide: ['appendix', 'pancreas'], note: 'The food tube is see-through. The liver sends bile into the small intestine. The gall bladder under it stores bile.' },
      { id: 'pancreas', label: 'Pancreas', from: [0.04, 0.03, 1], list: ['pancreas', 'stomach', 'small', 'liver'], ghost: ['liver', 'stomach', 'large', 'oesophagus', 'rectum', 'small'], hide: ['appendix', 'gallbladder'], note: 'Everything else is see-through. The pancreas lies behind the stomach and sends its juice into the small intestine.' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'villi', title: 'Villi', mag: 'light microscope', image: '/img/villi.webp', size: [1920, 1436], note: 'Villi of the small intestine, cut across and dyed. Each rounded shape is one villus.',
    about: 'Villi are tiny finger-like folds of the inner wall. Here we look at many of them end on, like fingers sliced through. Together they give a very large area for taking food in.',
    labels: [
      { id: 'villus', name: 'One villus', at: [495, 1015], text: 'One finger-like fold, cut across.' },
      { id: 'cover', name: 'Covering cells', at: [1133, 636], text: 'A single layer of cells covers the villus. Digested food passes in through them.' },
      { id: 'core', name: 'Middle of the villus', at: [920, 830], text: 'Digested food moves into tiny blood vessels here.' },
      { id: 'space', name: 'Space between villi', at: [1487, 657], text: 'The inside of the intestine, where the digested food is.' },
      { id: 'mucus', name: 'Mucus-making cell', at: [1393, 722], text: 'The pale oval cells make slimy mucus (goblet cells).', beyond: true },
    ],
  }),
  slide({
    id: 'cells', title: 'Gut lining cells', mag: '×400', image: '/img/gut-cells.webp', size: [1920, 1082], note: 'The inner lining of a mammal’s gut, seen from the side, with dye.',
    about: 'The lining that food touches is one layer of tall cells standing side by side.',
    labels: [
      { id: 'cell', name: 'Tall lining cell', at: [560, 420], text: 'These cells take digested food in.' },
      { id: 'edge', name: 'Edge facing the food', at: [741, 193], text: 'This surface has a very fine fringe (brush border) that makes the area even larger.', beyond: true },
      { id: 'nucleus', name: 'Nucleus', at: [815, 593], text: 'The control centre of a cell. The nuclei sit near the base of the cells.' },
      { id: 'mucus', name: 'Mucus-making cell', at: [1108, 215], text: 'A pale cell that makes mucus (goblet cell).', beyond: true },
      { id: 'below', name: 'Tissue underneath', at: [1050, 748], text: 'Supporting tissue below the lining.' },
    ],
  }),
  slide({
    id: 'saliva', title: 'Salivary gland', mag: 'light microscope', image: '/img/salivary-gland.webp', size: [1920, 1440], note: 'A salivary gland from under the jaw, cut thin and dyed.',
    about: 'A salivary gland is packed with small clusters of cells that make saliva. Tubes carry it to the mouth.',
    labels: [
      { id: 'cluster', name: 'Cluster of juice cells', at: [1085, 1215], text: 'Cells like these make saliva, which holds the enzyme salivary amylase.' },
      { id: 'pale', name: 'Pale cells', at: [830, 530], text: 'The paler cells make the slippery mucus part of saliva.', beyond: true },
      { id: 'duct', name: 'Tube (duct)', at: [572, 975], text: 'The saliva flows away along tubes like this one, cut across.' },
      { id: 'between', name: 'Supporting tissue', at: [780, 1075], text: 'Strands of tissue that hold the clusters together.' },
    ],
  }),
  slide({
    id: 'liver', title: 'Liver tissue', mag: 'light microscope', image: '/img/liver.webp', size: [1600, 1152], note: 'Liver tissue. This dye turns the cells blue-green and the fine fibres dark.',
    about: 'The liver is made of rows of cells. They make bile.',
    labels: [
      { id: 'cells', name: 'Liver cells', at: [300, 720], text: 'Rows of cells like these make bile.' },
      { id: 'fibres', name: 'Fine fibres', at: [460, 385], text: 'Thin dark fibres outline the rows of cells and the narrow channels between them.' },
      { id: 'bundle', name: 'Bundle of tubes', at: [850, 450], text: 'A knot of tough tissue that carries small blood vessels and a tube for bile.', beyond: true },
      { id: 'vessel', name: 'Blood vessel', at: [715, 630], text: 'The white gap is a vessel cut across.' },
    ],
  }),
];

export const COMPARE: CompareView[] = [
  {
    id: 'grinding', title: 'Cow and bird', heads: ['Grass eater (cow)', 'Bird'],
    left: { name: 'A young cow', image: '/img/calf.webp', size: [1400, 1000], marks: [{ name: 'Mouth', at: [1075, 350] }] },
    right: { name: 'Chicken gizzard, cut open', image: '/img/gizzard.webp', size: [1400, 999], marks: [{ name: 'Thick muscle', at: [1140, 235] }, { name: 'Tough ridged lining', at: [330, 380] }] },
    note: 'A resting calf (a still photo cannot show chewing) and the grinding bag from a chicken.',
    rows: [
      { what: 'Extra step with food', a: 'Brings it back up to chew again (rumination)', b: 'Grinds it in a gizzard' },
      { what: 'Where the extra grinding happens', a: 'In the mouth', b: 'In a muscular bag inside the body' },
    ],
  },
  {
    id: 'amoeba', title: 'Amoeba and you', heads: ['Amoeba', 'Human'],
    left: { name: 'Amoeba, one cell', image: '/img/amoeba.webp', size: [1920, 1329], marks: [{ name: 'Finger-like extension', at: [1735, 190] }, { name: 'Something taken in', at: [545, 1065] }] },
    right: { name: 'Your teeth', image: '/img/teeth.webp', size: [1600, 889], marks: [{ name: 'Teeth', at: [850, 320] }] },
    note: 'Two real photos, not to one scale: an Amoeba is far too small to see well without a microscope.',
    rows: [
      { what: 'Taking food in', a: 'Finger-like extensions surround it', b: 'Through the mouth' },
      { what: 'Where it is digested', a: 'In a food vacuole inside the cell', b: 'In a long tube (alimentary canal)' },
    ],
  },
];

const q = (question: Question) => question;
export const QUIZ: Question[] = [
  q({ q: 'Breaking complex food into simple forms is called…', image: '/img/teeth.webp', size: [1600, 889], note: 'Human teeth.', options: ['Egestion', 'Digestion', 'Absorption', 'Excretion'], answer: 1, why: 'Digestion makes food simple enough to be taken in.', page: 'journey' }),
  q({ q: 'What does salivary amylase break down?', image: '/img/salivary-gland.webp', size: [1920, 1440], note: 'A salivary gland, microscope.', options: ['Starch, into sugar', 'Protein, into amino acids', 'Fat, into droplets', 'Water, into salts'], answer: 0, why: 'This enzyme in saliva starts to break starch into sugar.', page: 'journey' }),
  q({ q: 'Which enzyme starts to digest protein in the stomach?', image: '/img/gut-cells.webp', size: [1920, 1082], note: 'Gut lining cells, microscope.', options: ['Lipase', 'Salivary amylase', 'Pepsin', 'Bile'], answer: 2, why: 'Pepsin works with the acid of the stomach. Bile is not an enzyme.', page: 'journey' }),
  q({ q: 'What is the wave-like movement that pushes food along?', image: '/img/gut-cells.webp', size: [1920, 1082], note: 'Gut lining cells, microscope.', options: ['Peristalsis', 'Emulsification', 'Egestion', 'Rumination'], answer: 0, why: 'Muscles squeeze in waves. This is peristalsis.', page: 'journey' }),
  q({ q: 'Which organ makes bile?', image: '/img/liver.webp', size: [1600, 1152], note: 'Tissue of the organ in question, microscope.', options: ['Pancreas', 'Stomach', 'Liver', 'Large intestine'], answer: 2, why: 'The liver makes bile, which breaks fat into droplets.', page: 'organs' }),
  q({ q: 'The marked shape is a finger-like fold, cut across. What are these folds called?', image: '/img/villi.webp', size: [1920, 1436], view: [380, 340, 1000, 900], mark: [920, 826], note: 'Wall of the small intestine, microscope.', options: ['Villi', 'Glands', 'Sphincters', 'Vacuoles'], answer: 0, why: 'Villi give a large area for taking food into the blood.', page: 'microscope' }),
  q({ q: 'How does this one-celled living thing, Amoeba, take food in?', image: '/img/amoeba.webp', size: [1920, 1329], note: 'Amoeba, microscope.', options: ['With teeth', 'Through a food pipe', 'With a gizzard', 'With finger-like extensions'], answer: 3, why: 'It surrounds food with its extensions and holds it in a food vacuole.', page: 'compare' }),
  q({ q: 'This is cut from a bird. What does this part do?', image: '/img/gizzard.webp', size: [1400, 999], note: 'A chicken’s gizzard, cut open.', options: ['It makes bile', 'It grinds food', 'It stores urine', 'It takes in air'], answer: 1, why: 'The gizzard is a muscular bag that grinds the food.', page: 'compare' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'organs', what: '3D digestive organs (liver, pancreas, intestines): HuBMAP Human Reference Atlas female reference organs (selected, merged, simplified and shaded)', by: 'Kristen Browne, Heidi Schlehlein and HRA contributors', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM352.BTSQ.586' },
  { id: 'organs-bp', what: '3D food pipe and stomach on the organs page: BodyParts3D 4.0 (smoothed, then refitted and reshaped to sit among the other organs)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
  { id: 'body', what: '3D body, bones, teeth and food path on the Follow food page: BodyParts3D 4.0 (parts selected, grouped, smoothed or simplified; front of pelvis smoothed)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'villi', what: 'Small intestinal villi in cross-section (resized)', by: 'Mikael Häggström, M.D.', licence: 'CC0 1.0', url: commons('Cross-section_histology_of_small_intestinal_villi_of_the_terminal_ileum.jpg') },
  { id: 'cells', what: 'Gut lining cells, 400× (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Epithelial_Tissues_Brush_Border_in_Simple_Columnar_Epithelium_(27854453998).jpg') },
  { id: 'saliva', what: 'Submandibular gland (resized)', by: 'Wbensmith', licence: 'CC BY 3.0', url: commons('WVSOM_Submandibular_Gland.JPG') },
  { id: 'liver', what: 'Liver, reticulin stain (cropped and resized)', by: 'Nephron', licence: 'CC BY-SA 3.0', url: commons('Liver_reticulin.jpg') },
  { id: 'teeth', what: 'Adult human teeth (cropped to the mouth and resized)', by: 'Genusfotografen (Tomas Gunnarsson) / Wikimedia', licence: 'CC BY-SA 4.0', url: commons('Adult_human_teeth.jpg') },
  { id: 'calf', what: 'Cow click: a calf resting (cropped and resized)', by: 'Kartiksinghthakur', licence: 'CC BY-SA 4.0', url: commons('Cow_click_by_Kartiksinghthakur.jpg') },
  { id: 'gizzard', what: 'Gizzard of chicken (cropped and resized)', by: 'Bjferstern', licence: 'CC BY-SA 3.0', url: commons('Gizzard_of_Chicken.JPG') },
  { id: 'amoeba', what: 'Amoeba proteus, locomotive form (cropped and resized)', by: 'SmallRex', licence: 'CC BY-SA 4.0', url: commons('Amoeba_proteus_locomotive_form.jpg') },
];

export const content: LessonContent = { name: 'Digestion', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
