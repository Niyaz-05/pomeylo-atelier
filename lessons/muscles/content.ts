/**
 * Words, labels and parts for the Muscles lesson, in school language with the NCERT term in brackets.
 * Facts: docs/SYLLABUS.md section 22 (with 6 and 21). Items for a teacher: NOTES.md.
 */
import type { Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'muscles', label: 'Muscles', icon: 'parts', title: 'The muscles of your body', goal: 'By the end you can find some big muscles and say what muscles do.' },
  { id: 'arm', label: 'Bend', icon: 'works', title: 'Bend and straighten an arm', goal: 'By the end you can say how two muscles work as a pair.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'Muscle close up', goal: 'By the end you can spot muscle fibres and stripes on real slides.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

/* The muscles are red; where the model's data marks tendon and sheet, they are pale. */
const flesh: TissueLook = { color: '#a8413a', roughness: 0.42, clearcoat: 0.45, sheen: 0.3, sheenColor: '#ff9d8a', rim: 0.22, mottle: 0.4, mottleTint: '#7a4040', fat: 0.9, fatColor: '#e4d8c4' };
const tendon: TissueLook = { color: '#e4d8c4', roughness: 0.35, clearcoat: 0.6, rim: 0.2, mottle: 0.15, mottleTint: '#b8a890' };
export const BONE: TissueLook = { color: '#ddd0b2', roughness: 0.55, clearcoat: 0.25, rim: 0.12, mottle: 0.2, mottleTint: '#a89878' };

const ARM_PHOTO = { image: '/img/flexed-arm.webp', size: [900, 1344] as [number, number] };
const part = (id: string, name: string, text: string, extra: Partial<ModelPart> = {}): ModelPart => ({ id, name, text, nodes: [id], look: flesh, ...extra });

const PARTS: ModelPart[] = [
  part('biceps', 'Upper arm (biceps)', 'It bends the arm. It is voluntary.', { beyond: true, real: { ...ARM_PHOTO, at: [525, 960], from: 'a bent arm', span: 700 } }),
  part('triceps', 'Upper arm (triceps)', 'It straightens the arm. It works as a pair with the biceps.', { beyond: true }),
  part('shoulder', 'Shoulder muscle', 'It helps to lift the arm.', { beyond: true }),
  part('chest', 'Chest muscle', 'It helps to move the arm across the body.', { beyond: true }),
  part('belly', 'Belly muscles', 'They help to bend and turn the body.', { beyond: true }),
  part('back', 'Large back muscles', 'They help to move the shoulders and arms.', { beyond: true }),
  part('thigh-front', 'Front of thigh', 'These muscles straighten the knee.', { beyond: true, real: { image: '/img/fibres.webp', size: [1920, 1082], at: [1097, 640], from: 'striated muscle (microscope)', span: 600 } }),
  part('thigh-back', 'Back of thigh', 'These muscles bend the knee: the other half of a pair.', { beyond: true }),
  part('calf', 'Calf', 'It pulls the heel up so that you can stand on your toes.', { beyond: true }),
  part('tendon', 'Heel tendon', 'A tough band that joins the calf muscle to the heel bone. Tendons join muscle to bone.', { beyond: true, look: tendon }),
  part('face', 'Face and neck muscles', 'Small muscles that move the face, jaw and head.', { beyond: true }),
  part('diaphragm', 'Diaphragm', 'A dome of muscle below the lungs, used in breathing. It moves down when you breathe in.'),
  part('other', 'Other muscles', 'Muscles, bones and cartilage work together to move you, as in dance and sport.'),
  part('bones', 'Bones', 'Muscles pull on bones. A muscle can only pull; it cannot push.', { look: BONE }),
];

/*
 * One model file, three ways of naming it. Each view numbers only what can be seen from there; the other
 * muscles join "Other muscles", so no number stands on a part that is not in the list.
 */
const view = (id: string, label: string, ids: string[], from: [number, number, number], note: string): ModelData => {
  const others = PARTS.map((p) => p.id).filter((n) => !ids.includes(n) && n !== 'diaphragm');
  const parts = ids.map((n) => { const p = PARTS.find((x) => x.id === n)!; return n === 'other' ? { ...p, nodes: ['other', ...others] } : p; });
  return { url: '/models/body.glb', parts, rest: id === 'inside' ? 'ghost' : 'hide', views: [{ id, label, from, note }] };
};
export const MODELS: Record<string, ModelData> = {
  front: view('front', 'Front', ['biceps', 'shoulder', 'chest', 'belly', 'thigh-front', 'face', 'other', 'bones'], [0.12, 0.02, 1], '3D model from real anatomy data; some muscles are shaped by hand. No skin. Pale parts are tendons and sheets.'),
  back: view('back', 'Back', ['triceps', 'shoulder', 'back', 'thigh-back', 'calf', 'tendon', 'other', 'bones'], [-0.12, 0.02, -1], 'The same model from behind. Muscles cover the bones and move them.'),
  inside: view('inside', 'Inside', ['diaphragm', 'bones'], [0.25, 0.1, 1], 'The other muscles are see-through, so the diaphragm shows inside the chest.'),
};

/** The three parts numbered on the arm model. */
export const ARM_PARTS = [
  { id: 'biceps', name: 'Biceps', beyond: true, text: 'On the front of the upper arm. When it contracts, the elbow bends.' },
  { id: 'triceps', name: 'Triceps', beyond: true, text: 'On the back of the upper arm. When it contracts, the arm straightens.' },
  { id: 'forearm', name: 'Forearm bones', text: 'The muscles pull on these bones through tendons.' },
];
export const ARM_NOTE = 'A model: real bone and muscle shapes, moved by a simple rule. Weight and other muscles are left out.';

const slide = (id: string, s: Omit<Slide, 'id' | 'image' | 'size'>): Slide => ({ id, image: `/img/${id}.webp`, size: [1920, 1082], ...s });
export const SLIDES: Slide[] = [
  slide('bundles', {
    title: 'Cut across', mag: '×400', note: 'Muscle that moves bones, cut across, with dye.',
    about: 'A muscle is made of many fibres packed in bundles. Here we look at their cut ends.',
    labels: [
      { id: 'fibre', name: 'One fibre, cut across', at: [1125, 370], text: 'A muscle fibre is a muscle cell. This is its cut end.' },
      { id: 'bundle', name: 'Wrapping round a bundle', at: [686, 768], beyond: true, text: 'A pale layer of tissue holds a bundle of fibres together.' },
      { id: 'gap', name: 'Space between fibres', at: [960, 592], text: 'Neighbouring fibres are separate. (White gaps can open while a slide is made.)' },
    ],
  }),
  slide('fibres', {
    title: 'Striated', mag: '×400', note: 'The same kind of muscle, seen along its length, with dye.',
    about: 'Striated (skeletal) muscle: long fibres side by side, crossed by stripes. We control it (voluntary).',
    labels: [
      { id: 'stripes', name: 'Stripes (striations)', at: [1097, 686], text: 'Fine light and dark lines across the fibres. Zoom in to see them.' },
      { id: 'edge', name: 'Line between fibres', at: [546, 768], text: 'The fibres lie side by side, all pulling the same way.' },
    ],
  }),
  slide('smooth', {
    title: 'Smooth', mag: '×200', note: 'Smooth muscle cells pulled apart on the slide, with dye.',
    about: 'Smooth muscle has no stripes. It works without our control (involuntary), as in the food pipe.',
    labels: [
      { id: 'cell', name: 'One muscle cell', at: [1215, 668], text: 'Thin, with pointed ends (spindle-shaped).' },
      { id: 'nucleus', name: 'Nucleus', at: [988, 274], text: 'The control centre of the cell.' },
    ],
  }),
  slide('cardiac', {
    title: 'Cardiac', mag: '×400', note: 'Heart muscle, cut along its fibres.',
    about: 'Cardiac muscle makes the wall of the heart. It is striped, but we do not control it (involuntary).',
    labels: [
      { id: 'fibre', name: 'Muscle fibre', at: [610, 640], text: 'Heart muscle fibres branch and join one another.' },
      { id: 'stripes', name: 'Stripes (striations)', at: [610, 420], text: 'Fine cross-stripes, as in the muscle on bones.' },
      { id: 'nucleus', name: 'Nucleus', at: [1332, 725], text: 'The control centre of a cell.' },
    ],
  }),
];

const pic = (name: string, note = 'A real microscope photo.') => ({ image: `/img/${name}.webp`, size: [1920, 1082] as [number, number], note });
const arm = { ...ARM_PHOTO, note: 'A real photo of a bent arm.' };
export const QUIZ: Question[] = [
  { q: 'What does a muscle do when it contracts?', ...arm, options: ['It gets shorter and pulls', 'It gets longer and pushes', 'It turns into bone', 'It fills with air'], answer: 0, why: 'A contracting muscle shortens and pulls. It cannot push.', page: 'arm' },
  { q: 'You bend your elbow. Which muscle is contracting?', ...arm, options: ['The triceps', 'The biceps', 'The diaphragm', 'The calf'], answer: 1, why: 'The biceps contracts to bend the arm, while the triceps relaxes.', page: 'arm' },
  { q: 'Which pair of actions straightens a bent arm?', ...arm, options: ['The biceps pushes it down', 'Both muscles relax and push', 'The triceps contracts, the biceps relaxes', 'The biceps contracts harder'], answer: 2, why: 'Muscles only pull, so a second muscle on the other side does the job.', page: 'arm' },
  { q: 'Which kind of muscle is this?', ...pic('smooth'), options: ['Striated', 'Cardiac', 'Smooth', 'Bone'], answer: 2, why: 'Thin, pointed cells with no stripes are smooth muscle.', page: 'microscope' },
  { q: 'Which muscle can you control as you choose (voluntary)?', ...pic('fibres'), options: ['Heart muscle', 'Food pipe muscle', 'Muscle on your bones', 'None of them'], answer: 2, why: 'Muscle on bones is voluntary. Heart and food pipe muscles are involuntary.', page: 'microscope' },
  { q: 'What makes a muscle cell shorten?', ...pic('bundles', 'Muscle fibres cut across.'), options: ['A nerve signal moves special proteins', 'Air fills the cell', 'A bone squeezes it', 'Blood pushes it from outside'], answer: 0, why: 'A nerve signal arrives and special proteins rearrange, so the cell shortens.', page: 'arm' },
  { q: 'Short of oxygen in hard exercise, muscles make…', ...arm, options: ['alcohol', 'lactic acid', 'starch', 'bile'], answer: 1, why: 'Without enough oxygen, muscles make lactic acid, which can cause cramps.', page: 'muscles' },
  { q: 'Which muscle moves down when you breathe in?', ...arm, note: 'Think of breathing.', options: ['The biceps', 'The diaphragm', 'The heart', 'The calf'], answer: 1, why: 'The diaphragm is a dome-shaped muscle used in breathing.', page: 'muscles' },
];

const BCC = { by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0' };
export const CREDITS: Credit[] = [
  { id: 'anatomy', what: '3D muscles and bones (simplified, grouped and merged; arm movement added; some muscles are modelled by hand in the source lab)', by: 'BodyParts3D 4.0, © The Database Center for Life Science, via Human Atlas and the muscular lab', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'bundles', what: 'Photo: skeletal muscle cut across (resized)', ...BCC, url: 'https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Cross_Section_Whole_Skeletal_Muscle_(41915835902).jpg' },
  { id: 'fibres', what: 'Photo: striated muscle fibres (resized)', ...BCC, url: 'https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Cross_Section_Whole_Skeletal_Muscle_(28089117818).jpg' },
  { id: 'smooth', what: 'Photo: smooth muscle (resized)', ...BCC, url: 'https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Teased_Smooth_(28024315638).jpg' },
  { id: 'cardiac', what: 'Photo: cardiac muscle (resized)', ...BCC, url: 'https://commons.wikimedia.org/wiki/File:Muscle_Tissue_Intercalated_Discs_in_Cardiac_Muscle_(41931906821).jpg' },
  { id: 'arm', what: 'Photo: bent arm (resized)', by: 'Daniel64 from Pixabay', licence: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:BicepsFromSIte.jpg' },
];

export const content: LessonContent = { name: 'Muscles', pages: PAGES, credits: CREDITS, slides: SLIDES, quiz: QUIZ, models: MODELS, differences: DIFFERENCES };
