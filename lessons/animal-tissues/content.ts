/**
 * Words, labels and places for the Animal tissues lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md section 6 (with 12, 13, 17, 21 and 22). Items for a teacher: NOTES.md.
 */
import type { CompareView, Credit, Label, LessonContent, PageInfo, Question, Side, Slide } from '../../src/engine/types';
import crops from './crops.json' with { type: 'json' };
import type { Kind, Organ } from './tissues';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'tissues', label: 'Body', icon: 'parts', title: 'Four tissues in your body', goal: 'By the end you can say where each of the four tissues is.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Tissues close up', goal: 'By the end you can find the cells in ten real photos.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Tell them apart', goal: 'By the end you can say how look-alike tissues differ.' },
  { id: 'identify', label: 'Identify', short: 'Spot', icon: 'works', title: 'Name that tissue', goal: 'Name each tissue, and each muscle, from a real slide.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export interface Tissue { id: Kind; button: string; name: string; text: string }
export const TISSUES: Tissue[] = [
  { id: 'covering', button: 'Covering', name: 'Covering tissue (epithelial)', text: 'Sheets of cells that cover and line surfaces.' },
  { id: 'joining', button: 'Joining', name: 'Connective tissue', text: 'It joins and supports other parts.' },
  { id: 'muscle', button: 'Muscle', name: 'Muscle tissue (muscular)', text: 'It brings about movement. There are three kinds.' },
  { id: 'nerve', button: 'Nerve', name: 'Nervous tissue', text: 'A network of nerve cells (neurons) that carries messages.' },
];

export interface Place {
  id: string; kind: Kind; name: string; text: string; beyond?: boolean;
  /** Where its number stands: the corner of this part of the model nearest to the point (metres; y is height). */
  on: Organ | 'skin'; near: [number, number, number];
  /** What the camera frames: middle height, height and width in metres, and the direction it looks from. */
  frame: { y: number; tall: number; wide: number; from?: [number, number, number] };
  /** A real photograph of this tissue, shown in a circle. `span` is how many picture pixels fill it. */
  photo?: { image: string; size: [number, number]; at: [number, number]; span: number; name: string };
}

const SIZE: [number, number] = [1920, 1082];
const real = (image: string, name: string, at: [number, number], span: number) => ({ image: `/img/${image}.webp`, size: SIZE, at, span, name });
const WHOLE = { y: 0.87, tall: 1.82, wide: 0.74 };

export const PLACES: Place[] = [
  { id: 'skin', kind: 'covering', name: 'Outer skin', text: 'The outer layer of skin is covering tissue. It covers the whole body.', on: 'skin', near: [-0.09, 0.62, 0.1], frame: WHOLE, photo: real('squamous', 'Flat covering cells', [960, 520], 900) },
  { id: 'lining', kind: 'covering', name: 'Gut lining', text: 'Covering tissue lines the inside of the stomach and intestines. From outside you see the tubes; the lining is within.', on: 'intestines', near: [0.04, 0.98, 0.12], frame: { y: 1.1, tall: 0.7, wide: 0.46 }, photo: real('columnar', 'Tall lining cells', [760, 540], 800) },
  { id: 'bone', kind: 'joining', name: 'Bone', text: 'A hard connective tissue. Bones make the frame that holds the body up.', on: 'bones', near: [-0.09, 0.62, 0.05], frame: WHOLE, photo: real('bone', 'Bone', [1016, 488], 940) },
  { id: 'cartilage', kind: 'joining', name: 'Cartilage', text: 'A firm, smooth connective tissue. Here: in the nose, the voice box, between the ribs and breastbone, and between the bones of the back.', on: 'cartilage', near: [-0.06, 1.24, 0.12], frame: { y: 1.37, tall: 0.62, wide: 0.42, from: [0.35, 0.05, 1] }, photo: real('cartilage', 'Cartilage', [1050, 420], 800) },
  { id: 'blood', kind: 'joining', name: 'Blood', text: 'A liquid connective tissue: plasma with cells in it. It flows inside the vessels, red and blue here.', on: 'vessels', near: [-0.08, 0.66, 0.04], frame: WHOLE, photo: real('blood', 'Blood', [900, 520], 800) },
  { id: 'tendon', kind: 'joining', beyond: true, name: 'Tendon', text: 'A tough band that joins muscle to bone. This one is above the heel. (Ligaments join bone to bone.)', on: 'tendons', near: [-0.1, 0.14, -0.09], frame: { y: 0.25, tall: 0.55, wide: 0.42, from: [-0.7, 0.1, -1] } },
  { id: 'skeletal', kind: 'muscle', name: 'On bones', text: 'Striated muscle moves your bones. You control it (voluntary).', on: 'muscles', near: [-0.11, 0.66, 0.1], frame: WHOLE, photo: real('skeletal', 'Striated muscle', [900, 450], 600) },
  { id: 'cardiac', kind: 'muscle', name: 'Heart wall', text: 'Cardiac muscle makes the wall of the heart. It works without your control (involuntary).', on: 'heart', near: [0.04, 1.29, 0.12], frame: { y: 1.3, tall: 0.34, wide: 0.3 }, photo: real('cardiac', 'Cardiac muscle', [900, 520], 700) },
  { id: 'smooth', kind: 'muscle', name: 'Food pipe and gut', text: 'Smooth muscle in these walls squeezes food along. It works without your control (involuntary).', on: 'stomach', near: [0.07, 1.18, 0.12], frame: { y: 1.17, tall: 0.78, wide: 0.46 }, photo: real('smooth', 'Smooth muscle', [900, 420], 820) },
  { id: 'brain', kind: 'nerve', name: 'Brain', text: 'The brain is made of nervous tissue. The spinal cord and nerves are too, but they are not in this 3D model.', on: 'brain', near: [-0.05, 1.66, 0.08], frame: { y: 1.58, tall: 0.4, wide: 0.34, from: [0.55, 0.12, 1] }, photo: real('neuron', 'Nerve cell (from a spinal cord)', [850, 520], 1000) },
];

const slide = (id: string, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: `/img/${id}.webp`, size: SIZE, ...s });
const label = (id: string, name: string, at: [number, number], text: string): Label => ({ id, name, at, text });
export const SLIDES: Slide[] = [
  slide('squamous', {
    title: 'Flat lining', mag: '×400', note: 'Covering tissue seen from above, with dye.',
    about: 'Covering (epithelial) tissue: thin, flat cells packed into one sheet. This shape is called squamous.',
    labels: [
      label('cell', 'One flat cell', [900, 668], 'Each cell fits tightly against its neighbours, like floor tiles.'),
      label('edge', 'Edge between cells', [1090, 498], 'There is hardly any space between the cells.'),
      label('nucleus', 'Nucleus', [930, 232], 'The control centre of a cell. It looks pale here.'),
    ],
  }),
  slide('columnar', {
    title: 'Tall lining', mag: '×400', note: 'The lining of a mammal’s gut, cut across, with dye.',
    about: 'Covering (epithelial) tissue from the gut: tall cells standing side by side. This shape is called columnar.',
    labels: [
      label('cell', 'Tall cell', [725, 640], 'A tall, narrow cell that takes in digested food.'),
      label('nucleus', 'Nucleus', [850, 427], 'The nuclei lie in a row.'),
      label('surface', 'Free surface', [556, 480], 'This edge faces the space inside the gut.'),
      label('below', 'Tissue underneath', [1150, 270], 'The sheet of lining cells rests on connective tissue.'),
    ],
  }),
  slide('skeletal', {
    title: 'Striated', mag: '×400', note: 'Muscle that moves bones, with dye.',
    about: 'Striated muscle: long fibres lying side by side, crossed by fine stripes. We move it as we choose (voluntary).',
    labels: [
      label('fibre', 'Muscle fibre', [560, 560], 'A very long muscle cell. It shortens when a nerve signal arrives.'),
      label('stripes', 'Stripes (striations)', [960, 380], 'Fine light and dark lines across the fibre. Zoom in to see them.'),
      label('gap', 'Space between fibres', [1268, 300], 'Thin tissue separates one fibre from the next.'),
    ],
  }),
  slide('smooth', {
    title: 'Smooth', mag: '×200', note: 'Smooth muscle cells pulled apart on the slide, with dye.',
    about: 'Smooth muscle: thin cells, pointed at the ends, without stripes. It works without our control (involuntary).',
    labels: [
      label('cell', 'One muscle cell', [1215, 668], 'A single cell, thin and tapering (spindle-shaped).'),
      label('nucleus', 'Nucleus', [988, 274], 'Each smooth muscle cell has a nucleus.'),
    ],
  }),
  slide('cardiac', {
    title: 'Cardiac', mag: '×400', note: 'Heart muscle, cut along its fibres.',
    about: 'Cardiac muscle: the muscle of the heart wall. It is striped, yet we cannot control it (involuntary).',
    labels: [
      label('fibre', 'Muscle fibre', [610, 640], 'A heart muscle cell. These fibres branch and join one another.'),
      label('stripes', 'Stripes (striations)', [610, 420], 'Fine cross-stripes, as in the muscle on bones.'),
      label('nucleus', 'Nucleus', [1332, 725], 'The control centre of a cell.'),
      label('gap', 'Space between fibres', [440, 610], 'Thin tissue between the fibres, where tiny blood vessels run.'),
    ],
  }),
  slide('blood', {
    title: 'Blood', mag: '×400', note: 'A thin smear of human blood, with dye.',
    about: 'Blood is a liquid connective tissue: cells carried in plasma.',
    labels: [
      label('red', 'Red blood cell', [940, 742], 'It carries oxygen with a red pigment (haemoglobin).'),
      label('white', 'White blood cell', [718, 258], 'It helps to fight germs. The dye shows its dark nucleus.'),
      label('plasma', 'Where plasma was', [832, 619], 'The liquid part (plasma) fills the space round the cells. On a dried smear it looks pale.'),
    ],
  }),
  slide('cartilage', {
    title: 'Cartilage', mag: '×200', note: 'Cartilage cut across, with dye.',
    about: 'Cartilage is a connective tissue: cells set well apart in a smooth, firm material.',
    labels: [
      label('cell', 'Cartilage cell', [1047, 368], 'It sits in its own small space.'),
      label('matrix', 'Firm material', [1100, 238], 'The smooth material between the cells (matrix) makes cartilage firm but bendable.'),
      label('lining', 'A covering sheet', [200, 850], 'A neighbour on the same slide: tall cells of a covering tissue.'),
      label('outer', 'Dense outer layer', [1790, 110], 'A tighter layer at the edge of the cartilage.'),
    ],
  }),
  slide('bone', {
    title: 'Bone', mag: '×200', note: 'A very thin slice of dry human bone, ground flat.',
    about: 'Bone is a hard connective tissue, laid down in rings round small canals.',
    labels: [
      label('canal', 'Central canal', [1016, 488], 'In living bone, blood vessels run through it.'),
      label('cells', 'Space of a bone cell', [547, 420], 'Each dark spot is where a bone cell lived.'),
      label('channels', 'Fine channels', [1010, 262], 'Hair-thin lines that link the spaces.'),
      label('hard', 'Hard material', [1010, 745], 'Rings of hard material (matrix) give bone its strength.'),
    ],
  }),
  slide('neuron', {
    title: 'Nerve cell', mag: '×400', note: 'A large nerve cell from a spinal cord, spread on the slide, with dye.',
    about: 'Nervous tissue is made of nerve cells (neurons) that carry electrical signals.',
    labels: [
      label('body', 'Cell body', [830, 380], 'The wide middle of the nerve cell.'),
      label('branch', 'Branch', [200, 478], 'Long branches carry signals to and from the cell body.'),
      label('branch2', 'Another branch', [1225, 115], 'Many branches let one cell link with many others.'),
      label('small', 'Small neighbouring cells', [1298, 368], 'Each dark dot is the nucleus of a much smaller cell.'),
    ],
  }),
  slide('fat', {
    title: 'Fat', mag: '×400', beyond: true, note: 'Fat tissue cut across, with dye.',
    about: 'Fat (adipose) tissue is a connective tissue that stores fat and helps keep the body warm.',
    labels: [
      label('cell', 'Fat cell', [1115, 215], 'It looks empty because the fat is washed out while the slide is made.'),
      label('wall', 'Thin edge', [1137, 520], 'Only a thin rim of cytoplasm and membrane surrounds the fat.'),
      label('nucleus', 'Nucleus', [1055, 718], 'The store of fat pushes the nucleus to the side.'),
    ],
  }),
];

const side = (id: string, name: string): Side => {
  const box = crops.compare.find(([file]) => file === id)!;
  const [w, h] = [box[4] as number, box[5] as number];
  return { name, image: `/img/${id}.webp`, size: [900, Math.round((h * 900) / w)] };
};
export const COMPARE: CompareView[] = [
  {
    id: 'muscles', title: 'Muscles', heads: ['Striated', 'Smooth'], left: side('cmp-striped', 'Striated muscle'), right: side('cmp-smooth', 'Smooth muscle'),
    note: 'Two real slides. They are magnified differently, so do not compare sizes.',
    rows: [
      { what: 'Stripes across', a: 'Yes', b: 'No' },
      { what: 'Control', a: 'We control it (voluntary)', b: 'Not under our control (involuntary)' },
      { what: 'Found', a: 'On bones', b: 'Food pipe and gut walls' },
      { what: 'Cell shape', a: 'Long, straight fibres', b: 'Thin, pointed ends', beyond: true },
    ],
  },
  {
    id: 'heart', title: 'Heart', heads: ['Striated', 'Cardiac'], left: side('cmp-striped', 'Striated muscle'), right: side('cmp-heart', 'Cardiac muscle'),
    note: 'Both are striped. The colours come from how each slide was prepared.',
    rows: [
      { what: 'Stripes across', a: 'Yes', b: 'Yes' },
      { what: 'Control', a: 'Voluntary', b: 'Involuntary' },
      { what: 'Found', a: 'On bones', b: 'Only in the heart wall' },
      { what: 'Fibres', a: 'Unbranched', b: 'Branched and joined', beyond: true },
    ],
  },
  {
    id: 'lining', title: 'Lining', heads: ['Flat', 'Tall'], left: side('cmp-flat', 'Flat cells (from above)'), right: side('cmp-tall', 'Tall cells (side view)'),
    note: 'Two covering tissues, seen from different sides.',
    rows: [
      { what: 'Tissue', a: 'Covering (epithelial)', b: 'Covering (epithelial)' },
      { what: 'Cell shape', a: 'Thin and flat', b: 'Tall and narrow' },
      { what: 'Name of shape', a: 'Squamous', b: 'Columnar', beyond: true },
    ],
  },
  {
    id: 'support', title: 'Support', heads: ['Cartilage', 'Bone'], left: side('cmp-cartilage', 'Cartilage'), right: side('cmp-bone', 'Bone'),
    note: 'Two connective tissues that support the body.',
    rows: [
      { what: 'Feel', a: 'Firm but bendable', b: 'Hard and stiff' },
      { what: 'Cells', a: 'In spaces in smooth material', b: 'In spaces set in rings' },
      { what: 'Found', a: 'Nose, ear, windpipe', b: 'The skeleton', beyond: true },
    ],
  },
];

const q = (question: Question) => question;
const photo = (name: string) => ({ image: `/img/${name}.webp`, size: SIZE });
export const QUIZ: Question[] = [
  q({ q: 'How many main kinds of animal tissue are there?', ...photo('columnar'), note: 'A real microscope photo.', options: ['Two', 'Three', 'Four', 'Six'], answer: 2, why: 'Covering, connective, muscle and nervous tissue.', page: 'tissues' }),
  q({ q: 'The ring marks cells that float in a liquid. Which tissue is this?', ...photo('blood'), mark: [940, 742], note: 'A real microscope photo.', options: ['Connective', 'Muscle', 'Nervous', 'Covering'], answer: 0, why: 'This is blood: a liquid connective tissue.', page: 'microscope' }),
  q({ q: 'These thin, pointed cells have no stripes. Which muscle is it?', ...photo('smooth'), note: 'A real microscope photo.', options: ['Striated', 'Smooth', 'Cardiac', 'It is not muscle'], answer: 1, why: 'Smooth muscle cells are spindle-shaped and have no stripes.', page: 'compare' }),
  q({ q: 'Which muscle makes the wall of the heart?', ...photo('cardiac'), note: 'A real microscope photo.', options: ['Smooth muscle', 'Striated muscle that we control', 'No muscle', 'Cardiac muscle'], answer: 3, why: 'Cardiac muscle is the muscle of the heart.', page: 'tissues' }),
  q({ q: 'What is the large marked cell?', ...photo('neuron'), mark: [830, 400], note: 'A real microscope photo.', options: ['A nerve cell (neuron)', 'A muscle cell', 'A red blood cell', 'A bone cell'], answer: 0, why: 'A large cell body with long branches is a neuron.', page: 'microscope' }),
  q({ q: 'Which tissue forms sheets that cover and line surfaces?', ...photo('squamous'), note: 'A real microscope photo.', options: ['Connective', 'Nervous', 'Covering (epithelial)', 'Muscle'], answer: 2, why: 'Epithelial tissue forms covering and lining sheets.', page: 'tissues' }),
  q({ q: 'What is the liquid part of blood called?', ...photo('blood'), note: 'A real microscope photo.', options: ['Cytoplasm', 'Plasma', 'Cartilage', 'Platelet'], answer: 1, why: 'Blood is plasma with cells in it.', page: 'microscope' }),
  q({ q: 'Which muscle can you move whenever you choose?', ...photo('skeletal'), note: 'Three kinds: striated, smooth, cardiac.', options: ['Smooth', 'Cardiac', 'All three', 'Striated'], answer: 3, why: 'Striated muscle on bones is voluntary.', page: 'compare' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const BCC = 'Berkshire Community College Bioscience Image Library';
const NOT_STATED = 'Author not stated at the source (Wikimedia Commons)';
const micro = (id: string, what: string, file: string, by = NOT_STATED): Credit => ({ id, what: `${what} (resized and cropped)`, by, licence: 'CC0 1.0', url: commons(file) });
export const CREDITS: Credit[] = [
  { id: 'body', what: '3D body and organs: BodyParts3D 4.0 (parts selected and grouped, simplified; front of pelvis smoothed)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  micro('squamous', 'Simple squamous epithelium', 'Epithelial_Tissues_Simple_Squamous_Epithelium_(41722161301).jpg'),
  micro('columnar', 'Simple columnar epithelium', 'Epithelial_Tissues_Simple_Columnar_Epithelium_(27854452618).jpg'),
  micro('skeletal', 'Skeletal muscle', 'Muscle_Tissue_Cross_Section_Whole_Skeletal_Muscle_(28089117818).jpg'),
  micro('smooth', 'Teased smooth muscle', 'Muscle_Tissue_Teased_Smooth_(28024315638).jpg'),
  micro('cardiac', 'Cardiac muscle', 'Muscle_Tissue_Intercalated_Discs_in_Cardiac_Muscle_(41931906821).jpg', BCC),
  micro('blood', 'Human blood smear', 'Connective_Tissue_Human_Blood_Leukocyte_Survey_(41854907371).jpg', BCC),
  micro('cartilage', 'Hyaline cartilage', 'Connective_Tissue_Hyaline_Cartilage_(26989336187).jpg'),
  micro('bone', 'Compact bone', 'Connective_Tissue_Compact_Bone_(41068142774).jpg'),
  micro('neuron', 'Spinal cord motor neuron', 'Nervous_Tissue_Spinal_Cord_Motor_Neuron_(41850850692).jpg'),
  micro('fat', 'Adipose tissue', 'Connective_Tissue_Adipose_(41066513704).jpg'),
];

export const content: LessonContent = { name: 'Animal Tissues', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
