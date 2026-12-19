/**
 * All the words, in plain school language for Classes 8 to 10, with the NCERT term in brackets.
 * Anything past that syllabus is marked `beyond`. Label positions are measured on the photographs,
 * in each picture's own pixels.
 */
import type { CompareView, Label, LessonContent, PageInfo, Question, Slide as EngineSlide } from '../../src/engine/types';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'leaf', label: 'Leaf', icon: 'parts', title: 'Parts of a leaf', goal: 'By the end you can name the parts of a leaf.' },
  { id: 'structure', label: 'Structure', short: 'Layers', icon: 'layers', title: 'Layers of a leaf', goal: 'By the end you can name the layers inside a leaf.' },
  { id: 'food', label: 'Food making', short: 'Food', icon: 'works', title: 'How a leaf makes food', goal: 'By the end you can say what a leaf needs to make food.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Inside the leaf', goal: 'By the end you can find leaf cells, guard cells and chloroplasts.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Dicot and monocot leaves', goal: 'By the end you can tell a dicot leaf from a monocot leaf.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];
export const OTHER_PLANT = 'Different plant, same idea.';
/** What to say under a photo: page 1 shows a lilac leaf. */
export const plantNote = (plant: string) => `${plant}. ${plant.startsWith('Lilac') ? 'The same kind of plant as page 1.' : OTHER_PLANT}`;

const label = (id: string, name: string, at: [number, number], text: string, beyond?: boolean): Label => ({ id, name, at, text, beyond });

/** The two sides of one kind of leaf (lilac), scanned flat. The ruler in each scan gives the real size. */
export const LEAF_SIDES: Record<'top' | 'under', { image: string; size: [number, number]; labels: Label[]; caption: string }> = {
  top: {
    image: '/img/leaf-top.webp', size: [982, 1200], caption: 'A real lilac leaf, top side. With its stalk it is about 13 cm long. Drag to tilt it.',
    labels: [
      label('blade', 'Leaf blade (lamina)', [220, 560], 'The broad, flat part. It catches sunlight. It is thin, so gases can reach its cells.'),
      label('midrib', 'Midrib', [478, 640], 'The main vein. It supports the blade. Water comes in and food goes out through it.'),
      label('veins', 'Veins', [672, 650], 'They branch into smaller veinlets, making a net (reticulate venation). Xylem carries water. Phloem carries food.'),
      label('margin', 'Leaf edge (margin)', [958, 715], 'The border of the blade. A lilac leaf has a smooth edge.'),
      label('apex', 'Tip (apex)', [455, 20], 'The pointed end. In many leaves the tip helps water drip off.'),
      label('petiole', 'Stalk (petiole)', [575, 1095], 'It joins the blade to the stem. It helps hold the blade towards the light.'),
    ],
  },
  under: {
    image: '/img/leaf-under.webp', size: [978, 1200], caption: 'The underside of a lilac leaf. It looks paler, and the veins are easier to see.',
    labels: [
      label('blade', 'Leaf blade (lamina)', [185, 560], 'Underneath, the blade looks paler. Most stomata of a lilac leaf are on this side. They are too small to see here.'),
      label('midrib', 'Midrib', [490, 640], 'On this side the main vein stands out clearly.'),
      label('veins', 'Veins', [690, 690], 'The fine net of veins (reticulate venation) is easy to see on this side.'),
      label('margin', 'Leaf edge (margin)', [955, 715], 'The border of the blade, seen from below. It is smooth.'),
      label('apex', 'Tip (apex)', [456, 20], 'The pointed end of the leaf.'),
      label('petiole', 'Stalk (petiole)', [440, 1098], 'It joins the blade to the stem. The midrib continues from it into the blade.'),
    ],
  },
};
export const BACKLIT_NOTE = 'Light passes through the thin blade and the veins stand out.';

/**
 * The parts of the layer model on the Structure page, from top to bottom. `real` is the same part on one
 * of the photographs, shown beside the model.
 */
export interface LayerPart { id: string; name: string; text: string; real?: { image: string; size: [number, number]; at: [number, number]; plant: string; span: number } }
const privet = (at: [number, number]) => ({ image: '/img/slice-dicot.webp', size: [2400, 1353] as [number, number], at, plant: 'privet', span: 420 });
const maize = (at: [number, number]) => ({ image: '/img/maize-bar.webp', size: [2080, 1536] as [number, number], at, plant: 'maize', span: 420 });
export const LAYERS: LayerPart[] = [
  { id: 'cuticle', name: 'Cuticle', text: 'A thin waxy cover on the skin. It helps to stop water loss.' },
  { id: 'upper', name: 'Upper epidermis', text: 'One layer of flat, clear cells. Light passes through. It protects the leaf.', real: privet([1950, 590]) },
  { id: 'palisade', name: 'Palisade cells', text: 'Tall cells packed side by side, with many chloroplasts. Most food is made here.', real: privet([420, 650]) },
  { id: 'spongy', name: 'Spongy cells', text: 'Loose cells with air spaces between them. Gases move through the spaces.', real: privet([720, 880]) },
  { id: 'xylem', name: 'Xylem', text: 'Tubes that carry water and minerals from the roots into the leaf.', real: maize([885, 665]) },
  { id: 'phloem', name: 'Phloem', text: 'Tubes that carry food made in the leaf to the rest of the plant.', real: maize([1050, 870]) },
  { id: 'lower', name: 'Lower epidermis', text: 'The bottom layer of cells. In many leaves most stomata are here.', real: { image: '/img/slice-close.webp', size: [2400, 1353], at: [1995, 1100], plant: 'lilac', span: 620 } },
  { id: 'stoma', name: 'Stoma', text: 'A tiny pore between two guard cells. Gases and water vapour pass through it.', real: { image: '/img/stomata-surface.webp', size: [1800, 1350], at: [1478, 820], plant: 'spiderwort', span: 560 } },
];
export const MODEL_NOTE = 'A model, not a photo: real cells are less regular. Drag to turn it.';

/** `plant` becomes the note under each photo. */
type Slide = Omit<EngineSlide, 'note'> & { plant: string };
const PHOTOS: Slide[] = [
  {
    id: 'slice', title: 'Leaf slice', mag: '×40', image: '/img/slice-dicot.webp', size: [2400, 1353], plant: 'Privet',
    about: 'A very thin slice across a leaf. Dye makes the cells show.',
    labels: [
      label('upper', 'Upper skin (epidermis)', [1950, 590], 'One layer of clear cells. Light passes through it.'),
      label('palisade', 'Palisade layer', [420, 650], 'Tall cells packed side by side under the upper skin. Most food is made here.'),
      label('spongy', 'Spongy layer', [720, 880], 'Loose cells with large air spaces. Gases can move through them.'),
      label('midrib', 'Midrib vein', [1100, 860], 'The main vein cut across. It has tubes (xylem and phloem) for water and food.'),
      label('lower', 'Lower skin (epidermis)', [330, 872], 'The bottom layer of cells. In this plant most stomata are here.'),
    ],
  },
  {
    id: 'close', title: 'Cells close up', mag: '×400', image: '/img/slice-close.webp', size: [2400, 1353], plant: 'Lilac',
    about: 'The lower part of a leaf slice. Dyes make the cells blue, purple and green.',
    labels: [
      label('palisade', 'Palisade cells', [1300, 400], 'Long upright cells. In a living leaf they have many chloroplasts.'),
      label('vein', 'Small vein', [420, 345], 'A fine vein cut along its length. It brings water to the cells nearby.'),
      label('spongy', 'Spongy cells', [1090, 720], 'Loose, uneven cells. Gases pass in and out through their wet walls.'),
      label('air', 'Air space', [1390, 790], 'Air fills these gaps. Carbon dioxide moves through them to the cells.'),
      label('lower', 'Lower skin (epidermis)', [1995, 1100], 'A tight layer of cells. It protects the leaf and slows water loss.'),
    ],
  },
  {
    id: 'stoma', title: 'Stoma and guard cells', mag: '40× lens', image: '/img/stomata-surface.webp', size: [1800, 1350], plant: 'Spiderwort (Tradescantia)',
    about: 'The skin of a leaf seen from above, with two stomata.',
    labels: [
      label('guard', 'Guard cell', [195, 640], 'Two bean-shaped guard cells surround each stoma. They open and close it.'),
      label('pore', 'Stoma (pore)', [1478, 820], 'The slit between the two guard cells. Gases and water vapour pass through it.'),
      label('chloro', 'Chloroplasts', [1345, 800], 'Guard cells have chloroplasts, shown here as small round bodies.'),
      label('skin', 'Skin cell (epidermal cell)', [880, 360], 'A flat cell of the leaf skin.'),
    ],
  },
  {
    id: 'lily', title: 'Stomata, with scale', mag: 'bar 0.1 mm', image: '/img/lily-bar.webp', size: [2080, 1536], plant: 'Lily',
    about: 'The skin of a leaf seen from above, stained blue. It has many stomata.',
    scale: { px: 260, text: '0.1 mm' },
    labels: [
      label('guard', 'Guard cell', [165, 665], 'One of the two bean-shaped cells around a stoma.'),
      label('pore', 'Stoma (pore)', [1222, 787], 'The opening between two guard cells.'),
      label('nucleus', 'Nucleus', [1320, 560], 'The dark round body inside a guard cell.'),
      label('skin', 'Skin cell (epidermal cell)', [900, 255], 'A long flat cell of the leaf skin, with a wavy wall.'),
    ],
  },
  {
    id: 'maize', title: 'Maize slice', mag: 'bar 0.2 mm', image: '/img/maize-bar.webp', size: [2080, 1536], plant: 'Maize',
    about: 'A thin slice across a monocot leaf, with dye.',
    scale: { px: 240, text: '0.2 mm' },
    labels: [
      label('skin', 'Upper skin (epidermis)', [622, 345], 'One layer of cells covering the top of the leaf.'),
      label('mesophyll', 'Middle cells (mesophyll)', [660, 610], 'In maize these cells are of one kind. They have chloroplasts.'),
      label('xylem', 'Water tube (xylem)', [885, 665], 'A wide tube that carries water.'),
      label('phloem', 'Food tube (phloem)', [1050, 870], 'Small cells that carry food from the leaf.'),
      label('ring', 'Ring of cells', [290, 745], 'Large cells in a circle around a vein (bundle sheath).', true),
      label('bulliform', 'Bulliform cells', [105, 400], 'Large clear cells. When they lose water the leaf rolls up.', true),
    ],
  },
  {
    id: 'cells', title: 'Living cells', mag: '×400', image: '/img/cells.webp', size: [1500, 1500], plant: 'Elodea, a water plant',
    about: 'Living leaf cells with no dye. The small green dots are chloroplasts.',
    labels: [
      label('wall', 'Cell wall', [566, 668], 'The firm outer layer that gives a plant cell its shape.'),
      label('chloro', 'Chloroplasts', [728, 1135], 'Small green bodies where photosynthesis happens.'),
      label('cell', 'One cell', [628, 752], 'Much of the clear space inside is a large vacuole filled with cell sap.'),
    ],
  },
  {
    id: 'chloroplast', title: 'One chloroplast', mag: '×12 000', image: '/img/chloroplast.webp', size: [680, 516], plant: 'Anemone', beyond: true,
    about: 'Seen with an electron microscope, so it is black and white.',
    scale: { px: 94, text: '1 µm (one thousandth of a millimetre)' },
    labels: [
      label('envelope', 'Double membrane', [232, 408], 'Two thin membranes surround the chloroplast.', true),
      label('grana', 'Grana', [497, 152], 'Dark stacks of flat sacs. They hold chlorophyll and trap light.', true),
      label('stroma', 'Stroma', [318, 243], 'The fluid around the stacks. Sugar is built here.', true),
      label('drops', 'Oil droplets', [408, 257], 'The round black dots are small stores of fat.', true),
      label('wall', 'Cell wall', [300, 125], 'The thick dark band is the wall of the cell holding this chloroplast.'),
    ],
  },
];
export const SLIDES: EngineSlide[] = PHOTOS.map((s) => ({ ...s, note: plantNote(s.plant) }));

/** The slide used for the photosynthesis animation, and the paths the substances take on it. */
export const WORK_SIZE: [number, number] = [2400, 1353];
export const STOMA: [number, number] = [1520, 1085];
export const PATHS: Record<'water' | 'co2' | 'o2' | 'sugar', number[][][]> = {
  water: [[[0, 330], [430, 350], [720, 520], [1060, 690]], [[0, 330], [430, 345], [880, 230], [1330, 300]], [[430, 345], [700, 800], [900, 930]]],
  co2: [[[1520, 1353], [1520, 1085], [1470, 900], [1400, 700], [1310, 420]], [[1570, 1353], [1520, 1085], [1700, 910], [1830, 620], [1760, 340]]],
  o2: [[[1130, 330], [1380, 760], [1520, 1085], [1440, 1353]], [[2050, 360], [1780, 790], [1520, 1085], [1620, 1353]]],
  sugar: [[[1280, 260], [860, 370], [430, 350], [0, 300]], [[1960, 420], [1300, 610], [620, 420], [0, 370]]],
};

export const WORK_TEXT: Record<'light' | 'co2' | 'water' | 'none' | 'night', string> = {
  none: 'There is plenty of light, water and carbon dioxide. The leaf makes food quickly.',
  light: 'There is not enough light. More light would speed it up.',
  co2: 'There is not enough carbon dioxide.',
  water: 'The leaf is short of water. The stomata close, so little carbon dioxide gets in.',
  night: 'With no light, no food is made. The leaf only respires: oxygen goes in and carbon dioxide comes out.',
};
export const EQUATION = 'Carbon dioxide + water → glucose + oxygen (using sunlight and chlorophyll)';
export const CHLOROPHYLL_NOTE = 'Green chlorophyll, inside the chloroplasts, traps sunlight.';
export const AFTER_NOTE = 'Extra sugar is stored as starch. Water vapour leaves through the stomata (transpiration).';
export const WILT_ANSWER = 'A wilting plant is short of water. Water is needed to make food. The stomata also close, so carbon dioxide cannot get in.';

export const COMPARE: CompareView[] = [
  {
    id: 'whole', title: 'Whole leaf', heads: ['Dicot', 'Monocot'],
    left: { name: 'Dicot: lilac', image: '/img/leaf-top.webp', size: [982, 1200], mm: 135, close: { name: 'Net veins', image: '/img/leaf-under.webp', size: [978, 1200], at: [150, 450, 300] } },
    right: { name: 'Monocot: grass', image: '/img/grass.webp', size: [402, 5605], mm: 262, close: { name: 'Parallel veins', image: '/img/grass.webp', size: [402, 5605], at: [25, 3500, 350] } },
    note: 'Two whole leaves drawn to the same scale. The grass is Calamagrostis. Circles show a part larger.',
    rows: [
      { what: 'Veins (venation)', a: 'Branch into a net (reticulate)', b: 'Run side by side (parallel)' },
      { what: 'Seed leaves (cotyledons)', a: 'Two', b: 'One' },
      { what: 'Examples', a: 'Lilac (shown), mango, pea, rose', b: 'Grass (shown), maize, wheat, banana' },
    ],
  },
  {
    id: 'inside', title: 'Inside', heads: ['Dicot', 'Monocot'],
    left: {
      name: 'Dicot slice: privet', image: '/img/slice-dicot.webp', size: [2400, 1353], crop: [440, 1140],
      marks: [{ name: 'Upper skin', at: [1950, 590] }, { name: 'Palisade layer', at: [420, 650] }, { name: 'Spongy layer', at: [720, 880] }, { name: 'Midrib vein', at: [1100, 860] }],
    },
    right: {
      name: 'Monocot slice: maize', image: '/img/slice-monocot.webp', size: [2400, 1353], crop: [300, 800],
      marks: [{ name: 'Skin', at: [320, 408] }, { name: 'Middle cells', at: [915, 610] }, { name: 'Ring of cells', at: [572, 500], beyond: true }, { name: 'Midrib vein', at: [1140, 570] }, { name: 'Bulliform cells', at: [345, 635], beyond: true }],
    },
    note: 'Different plants, same idea. The two slices are shown at different magnifications.',
    rows: [
      { what: 'Middle layer (mesophyll)', a: 'Two kinds: palisade and spongy', b: 'One kind of cell' },
      { what: 'Stomata', a: 'Mostly on the lower side', b: 'On both sides' },
      { what: 'Ring of cells round each vein', a: 'Not clear', b: 'Clear in maize', beyond: true },
      { what: 'Bulliform cells', a: 'Absent', b: 'Help the leaf roll up when dry', beyond: true },
    ],
  },
];

type Asked = Omit<Question, 'note'> & { plant: string };
const ASKED: Asked[] = [
  { q: 'How are the veins arranged in this banana leaf?', image: '/img/banana.webp', size: [1100, 1564], plant: 'Banana', options: ['In a net (reticulate)', 'Side by side (parallel)', 'Spreading from one point, like fingers', 'In rings, one inside another'], answer: 1, why: 'Banana is a monocot. Its veins run parallel.', page: 'compare' },
  { q: 'What is the marked slit between the two curved cells?', image: '/img/stomata-surface.webp', size: [1800, 1350], view: [1050, 450, 750, 680], mark: [1478, 820], plant: 'Spiderwort', options: ['A stoma', 'A vein', 'A nucleus', 'A vacuole'], answer: 0, why: 'A stoma is a pore between two guard cells.', page: 'microscope' },
  { q: 'Which marked layer of the leaf makes most of the food?', image: '/img/slice-dicot.webp', size: [2400, 1353], mark: [420, 650], plant: 'Privet', options: ['Upper skin (epidermis)', 'Spongy layer', 'Palisade layer', 'Lower skin (epidermis)'], answer: 2, why: 'Palisade cells are near the light and have many chloroplasts.', page: 'microscope' },
  { q: 'What are the marked small green dots inside these cells?', image: '/img/cells.webp', size: [1500, 1500], mark: [728, 1135], plant: 'Elodea, a water plant', options: ['Nuclei', 'Stomata', 'Starch grains', 'Chloroplasts'], answer: 3, why: 'Chloroplasts are green because they hold chlorophyll.', page: 'microscope' },
  { q: 'A plant is kept in complete darkness. What happens to food-making?', image: '/img/slice-close.webp', size: [2400, 1353], plant: 'Lilac', options: ['It speeds up', 'It stops', 'It stays the same', 'It continues using oxygen instead of light'], answer: 1, why: 'Light is needed for photosynthesis, so no food is made in the dark.', page: 'food' },
  { q: 'The soil becomes very dry. What do the stomata do?', image: '/img/stomata-surface.webp', size: [1800, 1350], plant: 'Spiderwort', options: ['Open wider to take in water', 'Turn into chloroplasts', 'Close to save water', 'Stay wide open all the time'], answer: 2, why: 'Closed stomata save water, but less carbon dioxide gets in.', page: 'food' },
  { q: 'What is the main job of stomata?', image: '/img/leaf-top.webp', size: [982, 1200], plant: 'Lilac', options: ['Carry water from the roots', 'Trap sunlight', 'Store starch', 'Let gases and water vapour pass in and out'], answer: 3, why: 'Gas exchange and transpiration happen through stomata.', page: 'food' },
  { q: 'Which gas does a leaf give out while it makes food?', image: '/img/cells.webp', size: [1500, 1500], plant: 'Elodea, a water plant', options: ['Oxygen', 'Carbon dioxide', 'Nitrogen', 'Hydrogen'], answer: 0, why: 'Photosynthesis uses carbon dioxide and releases oxygen.', page: 'food' },
];

export const QUIZ: Question[] = ASKED.map((q) => ({ ...q, note: plantNote(q.plant) }));

export const CREDITS: LessonContent['credits'] = [
  { id: 'lilac-top', what: 'Lilac leaf, top side, scanned (background removed, resized)', by: 'Dmitry Makeev', licence: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:2020_year._Herbarium._Syringa_vulgaris._img-005.jpg' },
  { id: 'lilac-under', what: 'Lilac leaf, underside, scanned (background removed, resized)', by: 'Dmitry Makeev', licence: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:2020_year._Herbarium._Syringa_vulgaris._img-006.jpg' },
  { id: 'grass', what: 'Grass (Calamagrostis pseudophragmites) leaf, scanned (background removed, resized)', by: 'Dmitry Makeev', licence: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:2020_year._Herbarium._Calamagrostis._img-003.jpg' },
  { id: 'maize-bar', what: 'Maize leaf slice with scale bar (resized format)', by: 'Jon Houseman', licence: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Zea_mays_leaf.jpg' },
  { id: 'lily-bar', what: 'Lily leaf stomata with scale bar (resized format)', by: 'Jon Houseman', licence: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Lilium_stoma.jpg' },
  { id: 'privet', what: 'Privet (Ligustrum) leaf slice', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: 'https://commons.wikimedia.org/wiki/File:Angiosperm_Morphology_The_Mesophytic_Dicotyledonous_Leaf_of_Ligustrum_(36198193464).jpg' },
  { id: 'maize', what: 'Maize (Zea) leaf slice', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: 'https://commons.wikimedia.org/wiki/File:Angiosperm_Morphology_The_Monocotyledonous_Leaf_of_Zea_(37473345581).jpg' },
  { id: 'syringa', what: 'Lilac (Syringa) leaf slice', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: 'https://commons.wikimedia.org/wiki/File:Angiosperm_Morphology_Stomata_in_Lower_Epidermis_of_Syringa_Leaf_(36823825206).jpg' },
  { id: 'tradescantia', what: 'Tradescantia leaf skin with stomata (resized format)', by: 'Plant Image Library', licence: 'CC BY-SA 2.0', url: 'https://commons.wikimedia.org/wiki/File:TradescantiaEpidermis_40x_2_(35532236353).jpg' },
  { id: 'elodea', what: 'Elodea chloroplasts, 400× (resized)', by: 'Kelvinsong', licence: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Elodea_chloroplasts_1_400%C3%97.png' },
  { id: 'anemone', what: 'Chloroplast in a leaf of Anemone sp., electron microscope', by: 'and3k and caper437', licence: 'CC BY-SA 3.0', url: 'https://commons.wikimedia.org/wiki/File:Chloroplast_in_leaf_of_Anemone_sp_TEM_12000x.png' },
  { id: 'banana', what: 'Banana leaf detail (resized)', by: 'Ton Rulkens', licence: 'CC BY-SA 2.0', url: 'https://commons.wikimedia.org/wiki/File:Banana_Leaf_Detail_(4534814136).jpg' },
];

export const content: LessonContent = { name: 'The Leaf', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
