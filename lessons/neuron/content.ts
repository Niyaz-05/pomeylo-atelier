/**
 * Words, labels and parts for the Neuron and reflex lesson, in school language with the book term in brackets.
 * Facts: docs/SYLLABUS.md, "17. Neuron and reflex". Anything else is tagged "Beyond the book". See NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { CompareView, Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';
import type { CodePart } from '../../src/engine/three/CodeStage';

export const PAGES: PageInfo[] = [
  { id: 'neuron', label: 'Neuron', icon: 'parts', title: 'A nerve cell', goal: 'By the end you can name the parts of a nerve cell and say which way a message goes.' },
  { id: 'arc', label: 'Reflex arc', short: 'Arc', icon: 'layers', title: 'The reflex path', goal: 'By the end you can trace the path from a hot finger to a pulling muscle.' },
  { id: 'reflex', label: 'Try it', short: 'Try', icon: 'works', title: 'Send the message', goal: 'By the end you can predict what happens when the path is blocked.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Real nerve cells', goal: 'By the end you can find nerve cells and nerve fibres on real photos.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Side by side', goal: 'By the end you can say how a touch-me-not moves without any nerves.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

type Name = 'motor' | 'cells' | 'branched' | 'along' | 'across' | 'open' | 'touched';
const SIZE: Record<Name, [number, number]> = { motor: [1600, 902], cells: [1600, 902], branched: [1344, 1024], along: [1600, 902], across: [1600, 902], open: [1600, 1200], touched: [1600, 1200] };
const photo = (name: Name, at: [number, number], from: string, span: number) => ({ image: `/img/${name}.webp`, size: SIZE[name], at, from, span });

/* ---------- the nerve cell model ---------- */
export const NEURON: CodePart[] = [
  { id: 'dendrite', name: 'Dendrites', text: 'Short, much-branched ends. A message starts here and runs towards the cell body.', real: photo('branched', [260, 400], 'brain nerve cell', 420) },
  { id: 'body', name: 'Cell body', text: 'The wide part of the cell. The message passes through it to the long fibre.', real: photo('motor', [890, 600], 'spinal cord nerve cell', 520) },
  { id: 'nucleus', name: 'Nucleus', text: 'A nerve cell is a cell, so it has a nucleus, inside the cell body.', real: photo('motor', [977, 541], 'spinal cord nerve cell', 300) },
  { id: 'axon', name: 'Axon', text: 'The long fibre. It carries the electrical message (nerve impulse) away from the cell body.', real: photo('along', [960, 430], 'fibres in a nerve', 520) },
  { id: 'myelin', name: 'Myelin sheath', beyond: true, text: 'A fatty wrapping round many axons, with small gaps. It lets the message travel faster.', real: photo('along', [690, 362], 'darkly stained fibres', 340) },
  { id: 'endings', name: 'Axon endings', text: 'The axon branches at its end. From here the message is passed on.' },
  { id: 'synapse', name: 'Synapse', text: 'A tiny gap before the next cell (blue). Chemicals carry the message across it.' },
];

/* ---------- the reflex arc ---------- */
export const ARC: CodePart[] = [
  { id: 'receptor', name: 'Receptor', text: 'Special nerve endings in the skin. They detect a change: here, heat.' },
  { id: 'sensory', name: 'Nerve to the cord', text: 'A nerve cell (sensory neuron, a name from beyond the book) carries the message from the skin to the spinal cord.', real: photo('along', [960, 430], 'fibres in a nerve', 520) },
  { id: 'cord', name: 'Spinal cord', text: 'The reflex arc is formed here. The message turns straight back, without waiting for you to think.', real: photo('motor', [890, 600], 'spinal cord nerve cell', 700) },
  { id: 'motor', name: 'Nerve to the muscle', text: 'Another nerve cell (motor neuron, a name from beyond the book) carries the message from the cord to the muscle.', real: photo('across', [600, 312], 'a nerve cut across', 380) },
  { id: 'muscle', name: 'Muscle', text: 'A muscle that bends the elbow (biceps). It contracts and the hand pulls away.' },
  { id: 'up', name: 'Path to the brain', text: 'The message also goes up to the brain. Then you feel it.' },
];
export const SLICE: CodePart[] = [
  { id: 'white', name: 'White matter', beyond: true, text: 'The outer part of the cord, made mostly of long fibres going up and down.' },
  { id: 'grey', name: 'Grey matter', beyond: true, text: 'The inner part, shaped a little like a butterfly. It holds nerve cell bodies.', real: photo('cells', [735, 415], 'spinal cord smear', 800) },
  { id: 'sensory', name: 'Sensory neuron', beyond: true, text: 'Brings the message from the skin into the back of the cord. Its cell body sits just outside.' },
  { id: 'relay', name: 'Relay neuron', beyond: true, text: 'A short nerve cell inside the cord. It takes the message across synapses from one neuron to the next.' },
  { id: 'motor', name: 'Motor neuron', beyond: true, text: 'Leaves the front of the cord and takes the message to the muscle.', real: photo('motor', [890, 600], 'motor neuron', 600) },
  { id: 'up', name: 'Path to the brain', text: 'The message is also sent up the cord to the brain.' },
];

export const NEURON_NOTE = 'A model, not a photo. Real nerve cells vary a lot; many axons are far longer than this.';
export const ARC_NOTE = 'A model on real anatomy data. The coloured paths are drawn thick and simplified.';
export const SLICE_NOTE = 'A model of a slice of spinal cord, back of the body at the top. Really there are very many cells.';
export const TRY_NOTE = 'A model, slowed down very much. A real reflex takes a fraction of a second.';

/* ---------- real photos ---------- */
const slide = (id: Name, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: `/img/${id}.webp`, size: SIZE[id], ...s });
export const SLIDES: Slide[] = [
  slide('cells', {
    title: 'Spinal cord', mag: '×100', note: 'Spinal cord spread thin on a slide and dyed.',
    about: 'One large nerve cell stands out among many small cells.',
    labels: [
      { id: 'body', name: 'Nerve cell body', at: [735, 415], text: 'The big dark shape with branches going out from it.' },
      { id: 'fibre', name: 'Long branch', at: [465, 458], text: 'A long, thin branch. On this photo we cannot tell for sure which branch is the axon.' },
      { id: 'small', name: 'Small cell nuclei', beyond: true, at: [531, 247], text: 'The many dots are nuclei of much smaller cells around the nerve cell.' },
    ],
  }),
  slide('motor', {
    title: 'One nerve cell', mag: '×200', note: 'A motor nerve cell from a spinal cord.',
    about: 'Nerve cells are long and branched.',
    labels: [
      { id: 'body', name: 'Cell body', at: [890, 600], text: 'The wide middle of the cell.' },
      { id: 'nucleus', name: 'Dark spot', at: [977, 541], text: 'A dark spot inside the cell body, where the nucleus lies.' },
      { id: 'branch', name: 'Branches', at: [1076, 349], text: 'Branches reaching out from the cell body.' },
      { id: 'long', name: 'Long branch', at: [509, 582], text: 'One branch runs far across the picture.' },
    ],
  }),
  slide('branched', {
    title: 'Dendrites', mag: '×40', note: 'A nerve cell from the brain of a patient with epilepsy, stained black (Golgi stain).',
    about: 'This stain colours only a few cells, so one cell’s branches can be followed.',
    labels: [
      { id: 'body', name: 'Cell body', at: [483, 434], text: 'The black knot where the branches meet.' },
      { id: 'dendrite', name: 'Dendrites', at: [183, 367], text: 'Thin branches that collect messages.' },
      { id: 'trunk', name: 'Thick branch', at: [758, 599], text: 'A thick dendrite running away from the cell body.' },
      { id: 'spine', name: 'Tiny bumps', beyond: true, at: [1115, 745], text: 'Little spines on the branches, where other cells make contact.' },
    ],
  }),
  slide('along', {
    title: 'Nerve, along', mag: '×200', note: 'Fibres from a nerve, stained with a dye that turns fat black (osmium).',
    about: 'A nerve is a bundle of many long fibres.',
    labels: [
      { id: 'fibre', name: 'One nerve fibre', at: [960, 430], text: 'One long thread: the axon of one nerve cell with its wrapping.' },
      { id: 'sheath', name: 'Dark wrapping', beyond: true, at: [690, 362], text: 'The fatty myelin sheath takes up the black dye.' },
    ],
  }),
  slide('across', {
    title: 'Nerve, across', mag: '×200', note: 'A nerve cut across and dyed.',
    about: 'Cut across, each fibre shows as a small ring.',
    labels: [
      { id: 'ring', name: 'One fibre, cut across', at: [600, 312], text: 'Each small ring is one fibre seen end on.' },
      { id: 'bundle', name: 'The bundle', at: [980, 600], text: 'Hundreds of fibres packed side by side.' },
      { id: 'edge', name: 'Edge of the bundle', at: [192, 492], text: 'The packed fibres end here.' },
    ],
  }),
];

const side = (name: string, id: Name) => ({ name, image: `/img/${id}.webp`, size: SIZE[id] });
export const COMPARE: CompareView[] = [
  {
    id: 'move', title: 'Nerves or none', heads: ['Your reflex', 'Touch-me-not'],
    left: side('A nerve cell from a spinal cord', 'motor'), right: side('Touch-me-not, being touched', 'touched'),
    note: 'Both react to a touch, in very different ways.',
    rows: [
      { what: 'Nerve cells', a: 'Yes', b: 'None' },
      { what: 'Muscles', a: 'Yes', b: 'None' },
      { what: 'What makes it move', a: 'A muscle contracts', b: 'Cells change their water content' },
    ],
  },
  {
    id: 'leaves', title: 'Open or touched', heads: ['Left alone', 'Touched'],
    left: side('Leaflets spread open', 'open'), right: side('Leaflets folding by a finger', 'touched'),
    note: 'Two different plants, seen from different distances.',
    rows: [
      { what: 'Leaflets', a: 'Spread flat', b: 'Closing up' },
      { what: 'Water in some cells', a: 'As before', b: 'Changed' },
      { what: 'Carried by nerves', a: 'No nerves', b: 'No nerves' },
    ],
  },
  {
    id: 'nerve', title: 'One nerve, two cuts', heads: ['Along', 'Across'],
    left: side('Fibres seen along', 'along'), right: side('Fibres cut across', 'across'),
    note: 'Two different samples with different dyes.',
    rows: [
      { what: 'A fibre looks like', a: 'A long thread', b: 'A small ring' },
      { what: 'Good for seeing', a: 'How long fibres are', b: 'How many are packed together' },
    ],
  },
];

const ask = (image: Name, note: string, question: Omit<Question, 'image' | 'size' | 'note'>): Question => ({ image: `/img/${image}.webp`, size: SIZE[image], note, ...question });
export const QUIZ: Question[] = [
  ask('motor', 'A real nerve cell.', { q: 'What is the marked part of this nerve cell?', mark: [890, 600], options: ['Cell body', 'Synapse', 'Muscle', 'Receptor'], answer: 0, why: 'It is the wide part that the branches come from.', page: 'microscope' }),
  ask('branched', 'A nerve cell stained black.', { q: 'Which way does a message normally travel in a neuron?', options: ['Axon, cell body, dendrite', 'Cell body, dendrite, axon', 'Dendrite, cell body, axon', 'Axon, dendrite, cell body'], answer: 2, why: 'It starts at the branched tips and leaves along the long fibre.', page: 'neuron' }),
  ask('along', 'Fibres of a nerve.', { q: 'In what form does a message travel along a neuron?', options: ['As flowing blood', 'As an electrical signal', 'As a sound', 'As a moving nucleus'], answer: 1, why: 'The nerve impulse is an electrical signal.', page: 'neuron' }),
  ask('across', 'A nerve cut across.', { q: 'What carries the message across the gap (synapse) to the next neuron?', options: ['A wire', 'A whole cell', 'Air', 'Chemicals'], answer: 3, why: 'Chemicals from the axon end cross the tiny gap.', page: 'neuron' }),
  ask('cells', 'From a spinal cord.', { q: 'Where is the path of a hand-from-flame reflex turned back to the arm?', options: ['In the spinal cord', 'In the hand muscle', 'In the heart', 'In the skin'], answer: 0, why: 'The reflex arc is formed in the spinal cord. The brain gets the message too.', page: 'arc' }),
  ask('cells', 'From a spinal cord.', { q: 'Which is the right order in a reflex?', options: ['Muscle, spinal cord, receptor', 'Spinal cord, receptor, muscle', 'Receptor, spinal cord, muscle', 'Receptor, muscle, spinal cord'], answer: 2, why: 'Detect, pass to the cord, send to the muscle.', page: 'arc' }),
  ask('motor', 'A motor nerve cell.', { q: 'Only the nerve to the muscle is blocked. What happens at the flame?', options: ['The arm pulls, nothing is felt', 'It is felt, but this reflex cannot move the arm', 'Nothing is felt and nothing moves', 'The arm pulls twice as fast'], answer: 1, why: 'The message still goes up to the brain, but cannot reach the muscle.', page: 'reflex' }),
  ask('touched', 'A touch-me-not.', { q: 'How does a touch-me-not fold its leaves?', options: ['With muscles', 'With nerve cells', 'With a spinal cord', 'By cells changing water content'], answer: 3, why: 'Plants have no nerves or muscles.', page: 'compare' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const bcc = 'Berkshire Community College Bioscience Image Library';
export const CREDITS: Credit[] = [
  { id: 'body', what: '3D skin, skull, backbone, bones, nerves and spinal cord: BodyParts3D 4.0 (parts selected, cut, simplified and bent at the elbow; spinal cord and nerves partly drawn in)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'muscle', what: '3D biceps muscle: BodyParts3D 4.0 (via the muscular lab; bent at the elbow)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://lifesciencedb.jp/bp3d/' },
  { id: 'brain', what: '3D brain: 3D Reference Organ for Brain, Female, v1.4, HuBMAP Human Reference Atlas, made from the Allen human brain atlas (outer parts only, simplified, fitted into the figure)', by: 'Kristen Browne and Heidi Schlehlein', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM674.NTLM.353' },
  { id: 'cells', what: 'Spinal cord motor neuron, 100× (resized)', by: bcc, licence: 'CC0 1.0', url: commons('Nervous_Tissue_Spinal_Cord_Motor_Neuron_(41850849912).jpg') },
  { id: 'motor', what: 'Spinal cord motor neuron, 200× (resized)', by: bcc, licence: 'CC0 1.0', url: commons('Nervous_Tissue_Spinal_Cord_Motor_Neuron_(41850850452).jpg') },
  { id: 'branched', what: 'Pyramidal hippocampal neuron, 40× (format changed)', by: 'MethoxyRoxy', licence: 'CC BY-SA 2.5', url: commons('Pyramidal_hippocampal_neuron_40x.jpg') },
  { id: 'along', what: 'Nerve bundle, long section, osmium, 200× (resized)', by: bcc, licence: 'CC0 1.0', url: commons('Nervous_Tissue_Nerve_Bundle_(40121801720).jpg') },
  { id: 'across', what: 'Nerve bundle, cross-section, 200× (resized)', by: bcc, licence: 'CC0 1.0', url: commons('Nervous_Tissue_Nerve_Bundle_(40106759090).jpg') },
  { id: 'open', what: 'Mimosa pudica, leaves open (resized)', by: 'Bluemoose', licence: 'CC BY-SA 3.0', url: commons('Mimosa_pudica_open.JPG') },
  { id: 'touched', what: 'Touch-me-not leaves folding (resized)', by: 'Soubhik', licence: 'CC BY-SA 4.0', url: commons('Touch-me-Not_(%E0%A6%B2%E0%A6%9C%E0%A7%8D%E0%A6%9C%E0%A6%BE%E0%A6%AC%E0%A6%A4%E0%A7%80).JPG') },
];

export const content: LessonContent = { name: 'Neuron and reflex', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
