/**
 * Words, steps, labels and parts for the Cell division lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md, section 4. Three facts used here are marked "unconfirmed" there (two cells in
 * mitosis, four in meiosis, cancer as uncontrolled division): see NOTES.md.
 */
import type { CompareView, Credit, Label, LessonContent, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { CodePart } from '../../src/engine/three/CodeStage';
import { chromatids, type Kind, type V } from './division';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'mitosis', label: 'Mitosis', icon: 'parts', title: 'One cell becomes two', goal: 'By the end you can say how mitosis makes two matching cells.' },
  { id: 'meiosis', label: 'Meiosis', icon: 'layers', title: 'Half for sex cells', goal: 'By the end you can say why sex cells get half the chromosomes.' },
  { id: 'fission', label: 'Fission', icon: 'works', title: 'New life by splitting', goal: 'By the end you can tell binary fission from multiple fission.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real dividing cells', goal: 'By the end you can spot dividing cells on real photos.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Side by side', goal: 'By the end you can tell mitosis, meiosis and cancer apart.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const SIZE = {
  onion: [1875, 1200], 'onion-slide': [1625, 1200], root: [1800, 1015], meiosis: [1875, 1200], anther: [1200, 834], plasmodium: [1500, 1100], chromosomes: [1982, 1209],
  'm-rest': [560, 560], 'm-prophase': [560, 560], 'm-metaphase': [560, 560], 'm-anaphase': [520, 520], 'm-telophase': [480, 480],
  'i-metaphase': [560, 560], 'i-anaphase': [560, 560], 'i-telophase': [560, 560], tetrad: [400, 400], schizont: [520, 520],
  'bowel-normal': [1000, 1000], 'bowel-cancer': [1000, 1000],
} satisfies Record<string, [number, number]> as Record<string, [number, number]>;
const image = (name: string) => ({ image: `/img/${name}.webp`, size: SIZE[name]! });
const real = (name: string, at: [number, number], from: string, span: number): ModelPart['real'] => ({ ...image(name), at, from, span });

/* ---------- the step-by-step pages ---------- */
export interface Step {
  id: string; name: string; text: string;
  /** The scientists' name for the step (not asked in the book). */
  term?: string;
  /** A real photo that belongs to this step, and what it shows. Steps without a fitting photo have none. */
  photo?: { image: string; says: string };
  parts: CodePart[];
  /** Where each part's number floats on the model. */
  anchors: Record<string, V>;
}
const photo = (name: string, says: string) => ({ image: `/img/${name}.webp`, says });
type Placed = [CodePart, V];
const step = (s: Omit<Step, 'parts' | 'anchors'>, placed: Placed[]): Step => ({ ...s, parts: placed.map(([p]) => p), anchors: Object.fromEntries(placed.map(([p, at]) => [p.id, at])) });
/** The place of one chromatid at a step, brought a little forward so that its number sits on it. */
const onChromosome = (kind: 'mitosis' | 'meiosis', n: number, key: string): V => { const c = chromatids(kind, n).find((x) => x.key === key)!; return [c.pos[0], c.pos[1], c.pos[2] + 0.3]; };

/* Mitosis */
const WALL: CodePart = { id: 'wall', name: 'Cell wall', text: 'The stiff outer layer of a plant cell.', real: real('root', [990, 678], 'onion root slice', 220) };
const PLASM: CodePart = { id: 'cytoplasm', name: 'Cytoplasm', text: 'The jelly-like filling. It is shared between the two new cells.', real: real('onion', [880, 290], 'onion root cell', 300) };
const NUCLEUS: CodePart = { id: 'nucleus', name: 'Nucleus', text: 'The control centre. It holds the chromosomes.', real: real('onion', [978, 348], 'onion root cell', 320) };
const threads = (text: string): CodePart => ({ id: 'chromosomes', name: 'Chromosomes', text, real: real('onion', [978, 348], 'onion root nucleus', 220) });
const chromosomesAt = (text: string, at: [number, number], from: string): CodePart => ({ id: 'chromosomes', name: 'Chromosomes', text, real: real('onion', at, from, 280) });
const SPINDLE: CodePart = { id: 'spindle', name: 'Spindle fibres', beyond: true, text: 'Very fine threads that move the chromosomes.', real: real('root', [1112, 755], 'onion root slice', 150) };
const NEW_WALL: CodePart = { id: 'newwall', name: 'New wall', beyond: true, text: 'Plant cells build a new wall between the two nuclei.', real: real('onion', [1419, 515], 'onion root cells', 280) };
const TWO_NUCLEI: CodePart = { ...NUCLEUS, name: 'New nuclei', text: 'One forms at each end, each with a full set of chromosomes.', real: real('onion', [1419, 515], 'onion root cells', 320) };

const MITOSIS: Step[] = [
  step({ id: 'start', name: 'Before dividing', term: 'interphase', text: 'A cell that is not dividing yet. Its chromosomes are long, thin threads in the nucleus.', photo: photo('m-rest', 'Onion root cell, not dividing') },
    [[WALL, [-1.72, 1.2, 0.15]], [PLASM, [1.05, -1.35, -0.3]], [NUCLEUS, [0.9, 0.65, 0.5]], [threads('Thread-like carriers of genetic information (DNA). Too thin here to count.'), [-0.35, -0.2, 0.8]]]),
  step({ id: 'copy', name: 'DNA is copied', text: 'Before dividing, the cell copies its DNA. Now there is a set for each new cell.', photo: photo('m-rest', 'Not dividing yet. Copying cannot be seen.') },
    [[WALL, [-1.72, 1.2, 0.15]], [PLASM, [1.05, -1.35, -0.3]], [NUCLEUS, [0.9, 0.65, 0.5]], [threads('Each thread now has a copy. In the model the new copies are paler.'), [-0.35, -0.2, 0.8]]]),
  step({ id: 'show', name: 'Chromosomes show', term: 'prophase', text: 'The chromosomes coil up short and thick. Each is two copies joined together.', photo: photo('m-prophase', 'Chromosomes showing as threads') },
    [[WALL, [-1.72, 1.2, 0.15]], [PLASM, [1.05, -1.35, -0.3]], [chromosomesAt('Four in this model: two long, two short. Each is two joined copies.', [455, 310], 'dividing onion cell'), onChromosome('mitosis', 2, '01')]]),
  step({ id: 'line', name: 'Line up', term: 'metaphase', text: 'The chromosomes line up across the middle of the cell.', photo: photo('m-metaphase', 'Chromosomes across the middle') },
    [[WALL, [-1.72, 1.2, 0.15]], [chromosomesAt('Lined up in one row, each still two joined copies.', [1577, 382], 'dividing onion cell'), onChromosome('mitosis', 3, '01')], [SPINDLE, [0.42, 1.2, 0.2]]]),
  step({ id: 'pull', name: 'Pulled apart', term: 'anaphase', text: 'The two copies of each chromosome separate. One goes to each end.', photo: photo('m-anaphase', 'Two groups moving apart') },
    [[WALL, [-1.72, 1.2, 0.15]], [chromosomesAt('Each end gets one copy of every chromosome.', [1564, 670], 'dividing onion cell'), onChromosome('mitosis', 4, '01')], [SPINDLE, [0.2, 0.55, 0.2]]]),
  step({ id: 'two', name: 'Two cells', term: 'telophase', text: 'A new nucleus forms at each end and the cell divides. Both cells have 4 chromosomes, like the parent.', photo: photo('m-telophase', 'Two new cells') },
    [[WALL, [-1.72, 1.2, 0.15]], [PLASM, [1.05, -1.95, -0.3]], [TWO_NUCLEI, [0.72, 1.7, 0.6]], [NEW_WALL, [1.15, 0, 0.25]]]),
];

/* Meiosis */
const CASE: CodePart = { id: 'case', name: 'Cell wall', text: 'The outer layer of this plant cell.', real: real('meiosis', [520, 270], 'lily cell', 300) };
const M_PLASM: CodePart = { id: 'cytoplasm', name: 'Cytoplasm', text: 'The filling of the cell. It is shared out among the new cells.', real: real('meiosis', [470, 805], 'lily cell', 260) };
const M_NUCLEUS: CodePart = { id: 'nucleus', name: 'Nucleus', text: 'The control centre. It holds the chromosomes.', real: real('anther', [1055, 555], 'cell in a lily flower', 160) };
const pairs = (text: string, at?: [number, number]): CodePart => ({ id: 'chromosomes', name: 'Chromosomes', text, real: at && real('meiosis', at, 'dividing lily cell', 360) });
const M_WALLS: CodePart = { id: 'newwall', name: 'New walls', beyond: true, text: 'Walls form between the new cells.', real: real('anther', [299, 308], 'lily anther', 92) };
const ZYGOTE: CodePart = { id: 'zygote', name: 'Zygote', text: 'The single new cell made when two sex cells join.' };

const MEIOSIS: Step[] = [
  step({ id: 'start', name: 'Before dividing', text: 'A cell with 4 chromosomes, still long thin threads. A cell like this can divide to make sex cells.' },
    [[CASE, [-1.95, 1.25, 0.15]], [M_PLASM, [1.35, -1.25, -0.3]], [M_NUCLEUS, [0.9, 0.65, 0.5]]]),
  step({ id: 'copy', name: 'DNA is copied', text: 'The cell copies its DNA once. It will then divide twice.' },
    [[CASE, [-1.95, 1.25, 0.15]], [M_PLASM, [1.35, -1.25, -0.3]], [M_NUCLEUS, [0.9, 0.65, 0.5]]]),
  step({ id: 'pairs', name: 'Pairs line up', term: 'metaphase I', text: 'Matching chromosomes (one pink, one blue) meet in pairs across the middle.', photo: photo('i-metaphase', 'Lily: pairs at the middle') },
    [[CASE, [-1.95, 1.25, 0.15]], [pairs('Two long make one pair, two short the other.', [730, 200]), onChromosome('meiosis', 2, '01')]]),
  step({ id: 'part', name: 'Pairs separate', term: 'anaphase I', text: 'One chromosome of each pair goes to each end. Colours mix by chance, so cells can differ.', photo: photo('i-anaphase', 'Lily: two groups moving apart') },
    [[CASE, [-1.95, 1.25, 0.15]], [pairs('Each is still two joined copies.', [1265, 300]), onChromosome('meiosis', 3, '01')]]),
  step({ id: 'two', name: 'Two cells', term: 'telophase I', text: 'Two cells, each with 2 chromosomes. Each chromosome is still two copies.', photo: photo('i-telophase', 'Lily: a nucleus at each end') },
    [[CASE, [-1.95, 1.25, 0.15]], [pairs('2 in each cell: one long and one short.', [228, 810]), onChromosome('meiosis', 4, '01')], [M_WALLS, [1.7, 0, 0.25]]]),
  step({ id: 'again', name: 'Line up again', term: 'meiosis II', text: 'No new copying. In each cell the 2 chromosomes line up again.' },
    [[CASE, [-1.95, 1.25, 0.15]], [pairs('The two copies are about to separate.'), onChromosome('meiosis', 5, '01')], [M_WALLS, [1.7, 0, 0.25]]]),
  step({ id: 'four', name: 'Four cells', text: 'The copies separate. Four cells, each with 2 chromosomes: half the number, and half the DNA.', photo: photo('tetrad', 'Lily: four nuclei in one case') },
    [[CASE, [-1.95, 1.25, 0.15]], [pairs('2 in each of the four cells.'), onChromosome('meiosis', 6, '01')], [M_WALLS, [0, 1.75, 0.25]]]),
  step({ id: 'join', name: 'Two sex cells join', text: 'A sex cell joins one from the other parent (green). The new cell has 4 chromosomes again.' },
    [[ZYGOTE, [-1.6, 1.0, 0.15]], [pairs('2 from each sex cell make 4.'), onChromosome('meiosis', 7, 'p0')]]),
];

/* Fission */
const A_MEMBRANE: CodePart = { id: 'membrane', name: 'Cell membrane', text: 'The thin outer layer. It pinches in as the body divides.' };
const A_PLASM: CodePart = { id: 'cytoplasm', name: 'Cytoplasm', text: 'The jelly-like filling, shared between the two.' };
const aNucleus = (text: string): CodePart => ({ id: 'nucleus', name: 'Nucleus', text });
const BINARY: Step[] = [
  step({ id: 'one', name: 'One Amoeba', text: 'An Amoeba is a living thing made of just one cell.' },
    [[A_MEMBRANE, [-1.5, 0.9, 0.2]], [A_PLASM, [0.7, -1.05, 0.7]], [aNucleus('Holds the genetic material. It is copied before dividing.'), [0, 0.1, 1.2]]]),
  step({ id: 'nucleus', name: 'Nucleus divides', text: 'The genetic material is copied and the nucleus divides in two.' },
    [[A_MEMBRANE, [-1.45, 1.1, 0.2]], [A_PLASM, [0.75, -0.2, 0.7]], [aNucleus('Now two, moving to opposite ends.'), [0, 1.0, 1.0]]]),
  step({ id: 'pinch', name: 'Body pinches in', text: 'The cytoplasm pinches in at the middle.' },
    [[A_MEMBRANE, [-0.5, 0, 0.35]], [A_PLASM, [0.7, -1.6, 0.6]], [aNucleus('One in each half.'), [0, 1.1, 0.9]]]),
  step({ id: 'two', name: 'Two Amoebae', text: 'One parent has become two new individuals. This is binary fission.' },
    [[A_MEMBRANE, [-1.15, 1.55, 0.3]], [A_PLASM, [0.7, -1.75, 0.6]], [aNucleus('Each new Amoeba has its own.'), [0, 1.42, 0.9]]]),
];
const HOST: CodePart = { id: 'host', name: 'Red blood cell', text: 'Plasmodium is shown here living inside one.', real: real('plasmodium', [1053, 707], 'human blood', 420) };
const PARASITE: CodePart = { id: 'parasite', name: 'Plasmodium', text: 'A living thing made of just one cell.', real: real('plasmodium', [780, 525], 'human blood', 420) };
const MANY: CodePart = { id: 'nucleus', name: 'Many nuclei', text: 'Each will go into a new cell.', real: real('plasmodium', [763, 440], 'human blood', 300) };
const SMALL: CodePart = { id: 'small', name: 'New cells', text: 'Many small cells, each with a nucleus.', real: real('plasmodium', [780, 540], 'human blood', 360) };
const MULTIPLE: Step[] = [
  step({ id: 'one', name: 'One Plasmodium', text: 'A one-celled parent, here inside a red blood cell.' },
    [[HOST, [-1.9, 1.35, 0.1]], [PARASITE, [0.5, -0.45, 0.7]]]),
  step({ id: 'nuclei', name: 'Many nuclei', text: 'Its nucleus divides again and again, so one cell has many nuclei.', photo: photo('schizont', 'Plasmodium with many nuclei') },
    [[HOST, [-1.9, 1.35, 0.1]], [PARASITE, [-1.2, -0.75, 0.5]], [MANY, [0.62, 0.8, 0.8]]]),
  step({ id: 'cells', name: 'Many small cells', text: 'The cytoplasm divides up around the nuclei.', photo: photo('schizont', 'A real one at about this time') },
    [[HOST, [-1.9, 1.35, 0.1]], [SMALL, [0.62, 0.85, 0.75]]]),
  step({ id: 'free', name: 'All set free', text: 'One parent has given many new cells at once. This is multiple fission.' },
    [[SMALL, [1.5, 1.85, 0.7]]]),
];

export const STEPS: Record<Kind, Step[]> = { mitosis: MITOSIS, meiosis: MEIOSIS, binary: BINARY, multiple: MULTIPLE };

export const MODEL_NOTE: Record<Kind, string> = {
  mitosis: 'Left: a model of a plant cell with only 4 chromosomes. Photos: real onion root cells, a different cell at each step.',
  meiosis: 'A model with only 4 chromosomes. Photos, where there are any, are real lily cells, a different cell each time.',
  binary: 'A model of an Amoeba dividing, not a photo.',
  multiple: 'A model, not to scale. The photo is a real Plasmodium in human blood.',
};

/** The challenges of the first two pages: a number to choose, and a step to find. */
export interface Challenge { count: { q: string; options: number[]; answer: number; why: string }; find: { q: string; step: string; yes: string; no: string } }
export const CHALLENGES: Record<'mitosis' | 'meiosis', Challenge> = {
  mitosis: {
    count: { q: 'The parent cell has 4 chromosomes. How many will each new cell have?', options: [2, 4, 8], answer: 4, why: 'Each new cell gets one copy of every chromosome.' },
    find: { q: 'Go to the step where the two copies of each chromosome move apart.', step: 'pull', yes: 'Yes. One copy of each goes to each end.', no: 'Not this step. Look for two groups moving to the ends.' },
  },
  meiosis: {
    count: { q: 'The first cell has 4 chromosomes. How many will each of the four cells have?', options: [2, 4, 8], answer: 2, why: 'DNA is copied once but the cell divides twice, so the number halves.' },
    find: { q: 'Go to the step that brings the number back to 4.', step: 'join', yes: 'Yes. Joining two sex cells restores the number.', no: 'Not this step. Look for the step where two cells become one.' },
  },
};
export const ZYGOTE_NOTE = 'In flowers the four cells first become pollen, which later carries the male sex cells.';

/* ---------- microscope ---------- */
const slide = (name: string, id: string, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, ...image(name), ...s });
const pin = (id: string, name: string, at: [number, number], text: string, beyond?: boolean): Label => ({ id, name, at, text, beyond });
export const SLIDES: Slide[] = [
  slide('onion-slide', 'onion', {
    title: 'Mitosis', mag: 'dyed', note: 'Light microscope. Cells squashed flat from the tip of an onion root.', scale: { px: 582, text: '50 µm' },
    about: 'A root tip grows, so many of its cells are dividing. Most are between divisions.',
    labels: [
      pin('rest', 'Not dividing', [728, 348], 'A round nucleus with no separate chromosomes to see.'),
      pin('show', 'Chromosomes show', [205, 310], 'The chromosomes appear as a tangle of threads (prophase).', true),
      pin('line', 'Lined up', [1327, 382], 'Chromosomes in a band across the cell (metaphase).', true),
      pin('pull', 'Pulled apart', [1300, 660], 'Two groups of chromosomes moving apart (anaphase).', true),
      pin('two', 'Two new cells', [1169, 515], 'Two small nuclei with a boundary between them: the cell has just divided.'),
    ],
  }),
  slide('root', 'root', {
    title: 'Root slice', mag: 'dyed', note: 'Light microscope. A thin slice along the tip of an onion root.',
    about: 'New cells made by division stand in long rows. This is how the root grows longer.',
    labels: [
      pin('pull', 'Dividing cell', [1112, 755], 'Chromosomes have gone to two ends, with fine threads between them.'),
      pin('other', 'Another one', [1005, 842], 'The red threads are chromosomes. This cell has no round nucleus now.'),
      pin('rest', 'Nucleus', [1120, 572], 'The nucleus of a cell that is not dividing.'),
      pin('wall', 'Cell wall', [990, 678], 'The dark line between two neighbouring cells.'),
    ],
  }),
  slide('meiosis', 'lily', {
    title: 'Meiosis', mag: 'dyed', note: 'Light microscope. Cells in a lily flower that are making pollen.', scale: { px: 222, text: '10 µm' },
    about: 'Four cells in the first division of meiosis.',
    labels: [
      pin('line', 'Pairs at the middle', [730, 200], 'Chromosomes gathered across the middle (metaphase I).', true),
      pin('pull', 'Moving apart', [1265, 300], 'Two groups going to opposite ends (anaphase I).', true),
      pin('two', 'New nuclei', [228, 810], 'A nucleus at each end. A wall will separate them (telophase I).', true),
      pin('side', 'Another cell', [1285, 965], 'At the middle again, seen from a different angle.'),
    ],
  }),
  slide('anther', 'anther', {
    title: 'Four from one', mag: 'dyed', note: 'Light microscope. A lily pollen sac. The letters A, B, C are the photographer’s.', scale: { px: 152, text: '100 µm (a tenth of a millimetre)' },
    about: 'Many cells here are in different stages of meiosis.',
    labels: [
      pin('four', 'Four nuclei', [305, 308], 'One round case with four nuclei: four cells are forming from one.'),
      pin('dividing', 'Still dividing', [545, 345], 'Chromosomes can be seen as dark threads.'),
      pin('wall', 'Wall of the sac', [1062, 548], 'Cells of the flower around the new pollen. These are not dividing by meiosis.'),
    ],
  }),
  slide('plasmodium', 'plasmodium', {
    title: 'Multiple fission', mag: 'dyed', note: 'Light microscope. Human blood with Plasmodium malariae.',
    about: 'Plasmodium divides into many cells at once (multiple fission). Amoeba divides into only two (binary fission).',
    labels: [
      pin('parasite', 'Plasmodium', [800, 590], 'One parasite filling most of a red blood cell, about to become many.'),
      pin('nucleus', 'A nucleus', [763, 440], 'Each dark dot is a nucleus for one new cell.'),
      pin('pigment', 'Brown patch', [743, 520], 'A waste colour the parasite leaves behind.', true),
      pin('red', 'Red blood cell', [1053, 707], 'An ordinary red blood cell, with no parasite.'),
    ],
  }),
  slide('chromosomes', 'chromosomes', {
    title: 'Chromo­somes', mag: 'dyed', note: 'One man’s chromosomes, cut out of a microscope photo and set in pairs.',
    about: 'In a dividing cell chromosomes are short enough to be seen one by one. Here they are sorted by size.',
    labels: [
      pin('pair', 'A pair', [341, 160], 'Two matching chromosomes: one from the mother, one from the father.', true),
      pin('bands', 'Bands', [749, 180], 'The dye gives each kind of chromosome its own pattern of stripes.', true),
      pin('small', 'A small pair', [1200, 1070], 'Chromosomes differ in length. There are 23 pairs here, 46 in all.', true),
      pin('xy', 'X and Y', [1652, 1035], 'The one pair that does not match in a man: a long X and a short Y.', true),
    ],
  }),
];

/* ---------- compare ---------- */
export const COMPARE: CompareView[] = [
  {
    id: 'divisions', title: 'Two divisions', heads: ['Mitosis', 'Meiosis'],
    left: { name: 'Mitosis: onion root', ...image('m-anaphase'), marks: [{ name: 'Moving apart', at: [270, 262] }] },
    right: { name: 'Meiosis: lily flower', ...image('i-anaphase'), marks: [{ name: 'Moving apart', at: [270, 285] }] },
    note: 'Real photos of two plants, at different magnifications.',
    rows: [
      { what: 'Used for', a: 'Growth and repair', b: 'Making sex cells' },
      { what: 'Cells at the end', a: 'Two', b: 'Four' },
      { what: 'Chromosome number', a: 'Same as the parent', b: 'Half of the parent' },
      { what: 'What it leads to', a: 'Similar cells', b: 'Variation' },
      { what: 'Times the cell divides', a: 'Once', b: 'Twice', beyond: true },
    ],
  },
  {
    id: 'cancer', title: 'Cancer', heads: ['Normal', 'Cancer'],
    left: { name: 'Normal bowel lining', ...image('bowel-normal') },
    right: { name: 'Bowel cancer', ...image('bowel-cancer') },
    note: 'Two parts of one slice of human large intestine. Single dividing cells cannot be made out here.',
    rows: [
      { what: 'Cell division', a: 'Controlled', b: 'Out of control' },
      { what: 'Look of the tubes', a: 'Even, side by side', b: 'Uneven shapes and sizes' },
      { what: 'Deeper layers', a: 'Lining stays in place', b: 'Can grow into them', beyond: true },
    ],
  },
];

/* ---------- quiz ---------- */
const ask = (name: string, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ ...image(name), note, ...question });
export const QUIZ: Question[] = [
  ask('m-prophase', 'A cell of an onion root.', { q: 'What are the thread-like bodies that carry DNA?', options: ['Cell walls', 'Vacuoles', 'Chromosomes', 'Chloroplasts'], answer: 2, why: 'Genetic information is carried on chromosomes as DNA.', page: 'mitosis' }),
  ask('m-rest', 'An onion root cell before dividing.', { q: 'What must a cell do before it divides?', options: ['Copy its DNA', 'Lose its nucleus', 'Halve its DNA', 'Join another cell'], answer: 0, why: 'The genetic material is copied first, so each new cell can get it.', page: 'mitosis' }),
  ask('m-telophase', 'Onion root: a cell has just divided.', { q: 'A cell with 8 chromosomes divides by mitosis. What does each new cell get?', options: ['4', '8', '16', '2'], answer: 1, why: 'Mitosis keeps the chromosome number the same.', page: 'mitosis' }),
  ask('i-anaphase', 'A lily cell dividing by meiosis.', { q: 'A cell with 8 chromosomes makes sex cells. How many does each sex cell have?', options: ['16', '8', '2', '4'], answer: 3, why: 'Meiosis halves the chromosome number.', page: 'meiosis' }),
  ask('anther', 'Cells inside the pollen sac of a lily.', { view: [790, 320, 260, 200], q: 'How many cells come from one cell by meiosis?', options: ['Two', 'Three', 'Four', 'Eight'], answer: 2, why: 'Meiosis divides twice and gives four cells.', page: 'meiosis' }),
  ask('chromosomes', 'Human chromosomes in pairs.', { q: 'What is the cell made when two sex cells join?', options: ['Zygote', 'Gamete', 'Parasite', 'Nucleus'], answer: 0, why: 'The zygote has the full number of chromosomes again.', page: 'meiosis' }),
  ask('plasmodium', 'Human blood under a microscope.', { q: 'The marked parasite splits into many cells at once. What is this called?', mark: [780, 530], options: ['Binary fission', 'Multiple fission', 'Meiosis', 'Fertilisation'], answer: 1, why: 'Plasmodium divides by multiple fission; Amoeba by binary fission, into two.', page: 'fission' }),
  ask('bowel-cancer', 'A slice of bowel with cancer.', { q: 'What goes wrong with cell division in cancer?', options: ['Cells stop dividing', 'Cells lose all their DNA', 'Cells divide only by meiosis', 'Cells divide out of control'], answer: 3, why: 'Cancer is linked to cells that keep dividing without control.', page: 'compare' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replaceAll(' ', '_'))}`;
export const CREDITS: Credit[] = [
  { id: 'onion', what: 'Mitosis (261 13): onion root meristem (cropped, resized, some views turned; scale bar redrawn)', by: 'Doc. RNDr. Josef Reischig, CSc.', licence: 'CC BY-SA 3.0', url: commons('Mitosis (261 13) Pressed; root meristem of onion (cells in prophase, metaphase, anaphase, telophase).jpg') },
  { id: 'root', what: 'Apical meristem in Allium root tip (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0', url: commons('Apical Meristem in Allium Root Tip (34886443100).jpg') },
  { id: 'meiosis', what: 'Meiosis (261 36): lily pollen mother cells (cropped, resized, some views turned; scale bar redrawn)', by: 'Doc. RNDr. Josef Reischig, CSc.', licence: 'CC BY-SA 3.0', url: commons('Meiosis (261 36)- Dividing pollen mother cells M I, A I, T I (metaphase I, anaphase I, telophase I) - Lilium plant.jpg') },
  { id: 'anther', what: 'Lilium anther (bottom strip cut off, one view cropped; scale bar redrawn)', by: 'Jon Houseman', licence: 'CC BY-SA 4.0', url: commons('Lilium anther 2 L.jpg') },
  { id: 'plasmodium', what: 'Mature Plasmodium malariae schizont, PHIL 2715 (cropped, resized)', by: 'CDC / Dr. Mae Melvin', licence: 'Public domain', url: commons('Mature Plasmodium malariae schizont PHIL 2715 lores.jpg') },
  { id: 'chromosomes', what: 'Human male karyotype (resized, white margins added)', by: 'National Human Genome Research Institute', licence: 'Public domain', url: commons('NHGRI human male karyotype.png') },
  { id: 'cancer', what: 'Low-grade colorectal adenocarcinoma, low magnification (two parts cut out, resized)', by: 'CoRus13', licence: 'CC BY-SA 4.0', url: commons('Low-grade colorectal adenocarcinoma, low mag.jpg') },
];

export const content: LessonContent = { name: 'Cell Division', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
