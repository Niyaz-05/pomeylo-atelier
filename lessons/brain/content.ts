/**
 * Words, labels, photos and questions for the Brain lesson. Facts: docs/SYLLABUS.md, section "Brain".
 * Neurons and reflexes have their own lesson. Items for a teacher: NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { CompareView, Credit, LessonContent, PageInfo, Question, Slide } from '../../src/engine/types';

export const PAGES: PageInfo[] = [
  { id: 'brain', label: 'Brain', icon: 'parts', title: 'The brain and its parts', goal: 'By the end you can find the fore-brain, mid-brain and hind-brain.' },
  { id: 'nerves', label: 'Nerves', icon: 'layers', title: 'The nervous system', goal: 'By the end you can tell central from peripheral, and say what protects them.' },
  { id: 'jobs', label: 'Jobs', icon: 'works', title: 'Which part does the job?', goal: 'By the end you can match each part of the brain to its work.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Nerve tissue, close up', goal: 'By the end you can spot nerve cells in real tissue.' },
  { id: 'compare', label: 'Compare', icon: 'compare', title: 'Real brains, side by side', goal: 'By the end you can tell the fore-brain from the cerebellum on a photo.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export const SLIDES: Slide[] = [
  {
    id: 'cerebellum', title: 'Cerebellum tissue', mag: '×200', image: '/img/cerebellum.webp', size: [1920, 1082],
    note: 'A thin slice of cerebellum, coloured with a silver stain.',
    about: 'The brain is made of enormous numbers of cells. The stain turns many nerve fibres black.',
    labels: [
      { id: 'large', name: 'Large nerve cells', at: [1428, 806], beyond: true, text: 'A row of large nerve cells (Purkinje cells).' },
      { id: 'small', name: 'Crowd of small cells', at: [330, 700], text: 'Very many small cells packed close together.' },
      { id: 'fibres', name: 'Nerve fibres', at: [1500, 330], text: 'Thin thread-like branches of nerve cells. They carry messages.' },
    ],
  },
  {
    id: 'neuron', title: 'A nerve cell', mag: '×200', image: '/img/neuron.webp', size: [1920, 1082],
    note: 'One large nerve cell from a spinal cord, spread on a slide and dyed.',
    about: 'The brain and spinal cord are built of nerve cells (neurons). You can study their parts in the nerve cell lesson.',
    labels: [
      { id: 'body', name: 'Cell body', at: [1262, 562], text: 'The wide part of this nerve cell.' },
      { id: 'nucleus', name: 'Nucleus', at: [1185, 650], text: 'The control centre of the cell. The darkest spot in it shows clearly.' },
      { id: 'branch', name: 'Long branch', at: [645, 690], text: 'Nerve cells are long and branched. Branches like this carry messages.' },
      { id: 'others', name: 'Small cells around', at: [1132, 178], text: 'The dark dots are the nuclei of other, much smaller cells.' },
    ],
  },
];

export const COMPARE: CompareView[] = [
  {
    id: 'regions', title: 'Two parts', heads: ['Fore-brain', 'Cerebellum'],
    left: { name: 'Fore-brain', image: '/img/forebrain.webp', size: [1120, 860] },
    right: { name: 'Cerebellum', image: '/img/cerebellum-cut.webp', size: [780, 600] },
    note: 'Two parts of one photo of a brain cut down the middle. The printed words and lines belong to the photo.',
    rows: [
      { what: 'Belongs to', a: 'Fore-brain', b: 'Hind-brain' },
      { what: 'Main jobs', a: 'Thinking; hearing, smell and sight; movement you choose', b: 'Precise movement, posture and balance' },
      { what: 'What you can see', a: 'Wide, rounded folds', b: 'Thin, close-set, leaf-like folds' },
    ],
  },
  {
    id: 'scan', title: 'Scan and brain', heads: ['MRI scan', 'Preserved brain'],
    left: { name: 'In the head', image: '/img/mri.webp', size: [720, 768], marks: [{ name: 'Skull', at: [335, 48] }, { name: 'Spinal cord', at: [447, 590] }] },
    right: { name: 'Taken out', image: '/img/sagittal.webp', size: [1024, 768], marks: [{ name: 'Fore-brain', at: [300, 215] }, { name: 'Cerebellum', at: [860, 590] }] },
    note: 'Two different people. Left: a scan of a head. Right: a preserved (plastinated) brain cut down the middle.',
    rows: [
      { what: 'How the picture was made', a: 'By a scanner, without cutting', b: 'With a camera' },
      { what: 'What surrounds the brain', a: 'Skull, skin and neck show', b: 'Nothing: only the brain' },
      { what: 'Colour', a: 'Shades of grey', b: 'Pale brown' },
    ],
  },
];

const q = (question: Question) => question;
const SAG = { image: '/img/sagittal.webp', size: [1024, 768] as [number, number], note: 'A brain cut down the middle.' };
const MRI = { image: '/img/mri.webp', size: [720, 768] as [number, number], note: 'MRI scan of a head.' };
export const QUIZ: Question[] = [
  q({ q: 'Which two make up the central nervous system?', ...MRI, options: ['Brain and nerves', 'Skull and backbone', 'Brain and spinal cord', 'Spinal cord and muscles'], answer: 2, why: 'Brain and spinal cord form the central nervous system.', page: 'nerves' }),
  q({ q: 'Nerves coming from the spinal cord belong to which system?', ...MRI, options: ['Peripheral nervous system', 'Central nervous system', 'Digestive system', 'Skeletal system'], answer: 0, why: 'Cranial and spinal nerves form the peripheral nervous system.', page: 'nerves' }),
  q({ q: 'What protects the spinal cord?', ...MRI, options: ['The ribs', 'The skull', 'The skin only', 'The backbone'], answer: 3, why: 'The backbone (vertebral column) protects the spinal cord.', page: 'nerves' }),
  q({ q: 'Which part of the brain does the thinking?', ...SAG, options: ['Medulla', 'Fore-brain', 'Cerebellum', 'Mid-brain'], answer: 1, why: 'The fore-brain is the main thinking part.', page: 'jobs' }),
  q({ q: 'What is the part inside the circle?', ...SAG, image: '/img/quiz-cut.webp', size: [620, 575], mark: [520, 450], options: ['Fore-brain', 'Medulla', 'Cerebellum', 'Skull'], answer: 2, why: 'The cerebellum has thin, close-set folds at the back and below.', page: 'compare' }),
  q({ q: 'A gymnast keeps her balance. Which part is most important for this?', ...SAG, options: ['Cerebellum', 'Medulla', 'Hunger part of the fore-brain', 'Skull'], answer: 0, why: 'The cerebellum looks after balance and posture.', page: 'jobs' }),
  q({ q: 'Which part controls blood pressure, salivation and vomiting?', ...SAG, options: ['Fore-brain', 'Cerebellum', 'Spinal nerves', 'Medulla'], answer: 3, why: 'These involuntary actions are controlled by the medulla.', page: 'jobs' }),
  q({ q: 'Which of these is a voluntary action?', image: '/img/neuron.webp', size: [1920, 1082], note: 'A nerve cell.', options: ['Mouth watering', 'Kicking a ball', 'Vomiting', 'Control of blood pressure'], answer: 1, why: 'You choose to kick a ball. The others happen without your choosing.', page: 'jobs' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D brain: 3D Reference Organ for Brain, Female, v1.4, HuBMAP Human Reference Atlas, made from the Allen human brain atlas (parts merged and simplified; fitted into the body figure and slightly reduced; recoloured; cut in half in some views)', by: 'Kristen Browne and Heidi Schlehlein', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM674.NTLM.353' },
  { id: 'body', what: '3D skin, skull, backbone, bones and eye nerves: BodyParts3D 4.0 (parts selected and simplified; front of pelvis smoothed; spinal cord and body nerves drawn in)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'sagittal', what: 'Human Brain Sagittal Section (resized; cropped for two close views and a quiz picture)', by: 'Shannan Muskopf', licence: 'CC BY-SA 3.0', url: commons('Human_Brain_Sagittal_Section.JPG') },
  { id: 'mri', what: 'MRI (one picture of the series, cropped, enlarged and lightened)', by: 'Daniel Schwen', licence: 'CC BY-SA 4.0', url: commons('MRI.png') },
  { id: 'sheep', what: 'Sheep brain 2 (cropped and resized)', by: 'Manimaran96', licence: 'CC0 1.0', url: commons('Sheep_brain_2.jpg') },
  { id: 'cerebellum', what: 'Cerebellum cross section, Purkinje cells, 200× (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Cerebellum_Cross_Section_Purkinje_Cells_(27187967707).jpg') },
  { id: 'neuron', what: 'Spinal cord motor neuron, 200× (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0 1.0', url: commons('Nervous_Tissue_Spinal_Cord_Motor_Neuron_(41850850452).jpg') },
];

export const content: LessonContent = { name: 'The Brain', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, differences: DIFFERENCES };
