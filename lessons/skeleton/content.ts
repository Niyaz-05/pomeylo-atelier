/**
 * Words, labels and parts for the Skeleton lesson, in school language.
 * Facts: docs/SYLLABUS.md, section 21. What it could not confirm is listed in NOTES.md.
 */
import type { Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';
import { arm, both, shin, SKULL_BONES, VERTEBRAE } from './bones';
import { DIFFERENCES } from './differences';

export const PAGES: PageInfo[] = [
  { id: 'parts', label: 'Skeleton', short: 'Bones', icon: 'parts', title: 'The human skeleton', goal: 'By the end you can name the main parts and what some of them protect.' },
  { id: 'joints', label: 'Joints', icon: 'works', title: 'How joints move', goal: 'By the end you can tell four kinds of joint apart.' },
  { id: 'microscope', label: 'Close up', short: 'Zoom', icon: 'microscope', title: 'Bones, close up', goal: 'By the end you can spot bone, cartilage and joints in real pictures.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

export const BONE: TissueLook = { color: '#dccaa2', roughness: 0.55, clearcoat: 0.22, sheen: 0.2, sheenColor: '#fff0d0', rim: 0.14, rimColor: '#ffe9c4', ao: 0.95, mottle: 0.35, mottleTint: '#b89a6c' };
export const CARTILAGE: TissueLook = { color: '#9fc0c4', roughness: 0.32, clearcoat: 0.7, rim: 0.3, rimColor: '#d8f2f4', ao: 0.7, mottle: 0.15, mottleTint: '#7e9ea6' };
export const TOOTH: TissueLook = { color: '#ece6d6', roughness: 0.25, clearcoat: 0.8, rim: 0.1, ao: 0.7, mottle: 0.1, mottleTint: '#cfc2a4' };
export const GUM: TissueLook = { color: '#b57672', roughness: 0.45, clearcoat: 0.5, ao: 0.8, mottle: 0.2, mottleTint: '#955a5a' };

const photo = (name: string, size: [number, number], at: [number, number], from: string, span: number) => ({ image: `/img/${name}.webp`, size, at, from, span });
const SIZES = { bone: [1600, 902], cartilage: [1600, 902], skull: [900, 1097], hand: [1000, 1420], knee: [900, 1540], shoulder: [900, 1358] } as const;
const size = (name: keyof typeof SIZES) => [...SIZES[name]] as [number, number];

const PARTS: ModelPart[] = [
  { id: 'skull', name: 'Skull', nodes: [...SKULL_BONES, 'tooth-*'], look: BONE, text: 'A strong bony box that protects the brain. The teeth are set in its jaws.', real: photo('skull', size('skull'), [436, 480], 'a human skull', 950) },
  { id: 'spine', name: 'Backbone', nodes: VERTEBRAE, look: { ...BONE, color: '#d6bd8c' }, text: 'The vertebral column, made of many small bones. It protects the spinal cord.' },
  { id: 'ribs', name: 'Rib cage', nodes: ['rib-*', 'manubrium', 'sternal-body', 'xiphoid'], look: { ...BONE, color: '#e2d3b0' }, text: 'Ribs curving round to the breastbone. The cage protects the lungs.' },
  { id: 'shoulders', name: 'Shoulder bones', nodes: both('clavicle', 'scapula'), look: { ...BONE, color: '#d2c09a' }, text: 'Collar bone in front, shoulder blade behind. They join the arms to the body.', real: photo('shoulder', size('shoulder'), [500, 380], 'an X-ray of a shoulder', 900) },
  { id: 'arms', name: 'Arms and hands', nodes: [...arm('left'), ...arm('right')], look: BONE, text: 'Long bones in the arm and many small ones in the wrist and fingers, so the hand can do fine work.', real: photo('hand', size('hand'), [490, 700], 'an X-ray of a hand', 1300) },
  { id: 'pelvis', name: 'Hip bones', nodes: both('hip-bone'), look: { ...BONE, color: '#cfb98c' }, text: 'A wide ring of bone, with the backbone, that carries the weight of the upper body to the legs.' },
  { id: 'legs', name: 'Legs and feet', nodes: ['femur-left', 'femur-right', 'patella-left', 'patella-right', ...shin('left'), ...shin('right')], look: BONE, text: 'Strong bones that hold you up and let you walk. Calcium and protein foods and exercise help bones.', real: photo('knee', size('knee'), [420, 700], 'a side X-ray of a knee', 1000) },
  { id: 'cartilage', name: 'Cartilage', nodes: ['costal-cartilage-*', 'disc-*'], look: CARTILAGE, text: 'Soft and bendable (blue-grey): joins ribs to breastbone and pads the backbone.', real: photo('cartilage', size('cartilage'), [800, 380], 'cartilage under a microscope', 800) },
];

const url = '/models/skeleton.glb';
const note = 'A real adult skeleton from scan data. Blue-grey: cartilage.';
export const MODELS: Record<string, ModelData> = {
  body: {
    url, rest: 'hide', parts: PARTS,
    views: [
      { id: 'front', label: 'Front', from: [0, 0, 1], note },
      { id: 'side', label: 'Side', from: [1, 0, 0.12], note: 'Left side: the backbone is curved.' },
      { id: 'back', label: 'Back', from: [0.08, 0, -1], note: 'From behind: backbone and shoulder blades.' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'bone', title: 'Hard bone, sliced', mag: 'light microscope', image: '/img/bone.webp', size: size('bone'), beyond: true,
    note: 'A very thin slice of compact bone.',
    about: 'Bone is living tissue. In compact bone the hard material lies in rings round narrow channels.',
    labels: [
      { id: 'canal', name: 'Central channel', at: [436, 457], text: 'In living bone, blood vessels and nerves run through it.', beyond: true },
      { id: 'rings', name: 'Rings of bone', at: [356, 425], text: 'Layers of hard material round the channel.', beyond: true },
      { id: 'spaces', name: 'Spaces for bone cells', at: [510, 405], text: 'The small dark spots are where bone cells lived.', beyond: true },
    ],
  }),
  slide({
    id: 'cartilage', title: 'Cartilage, sliced', mag: 'light microscope', image: '/img/cartilage.webp', size: size('cartilage'),
    note: 'Cartilage cut across, with pink dye.',
    about: 'Cartilage has cells set apart in a smooth, firm material. It is softer than bone and can bend.',
    labels: [
      { id: 'cells', name: 'Cartilage cells', at: [874, 406], text: 'Each cell sits in its own small space.' },
      { id: 'matrix', name: 'Smooth firm material', at: [800, 300], text: 'It makes cartilage firm but bendable.' },
      { id: 'edge', name: 'Outer covering', at: [1515, 140], text: 'A tighter layer round the cartilage.' },
      { id: 'lining', name: 'Lining (not cartilage)', at: [235, 725], text: 'A neighbouring tissue on the same slide.' },
    ],
  }),
  slide({
    id: 'skull', title: 'A human skull', mag: 'photo', image: '/img/skull.webp', size: size('skull'),
    note: 'A real skull in a collection, seen from the front. The round letter is a collection tag.',
    about: 'The flat bones round the brain are held by fixed joints. Only the lower jaw can move.',
    labels: [
      { id: 'box', name: 'Brain box', at: [436, 180], text: 'Bones joined tightly round the brain.' },
      { id: 'eye', name: 'Eye socket', at: [240, 437], text: 'A bony hollow that shelters the eye.' },
      { id: 'nose', name: 'Nose opening', at: [436, 597], text: 'The soft end of your nose is cartilage, so it is not here.' },
      { id: 'jaw', name: 'Lower jaw', at: [336, 960], text: 'The one skull bone that you can move.' },
    ],
  }),
  slide({
    id: 'shoulder', title: 'Shoulder X-ray', mag: 'X-ray', image: '/img/shoulder.webp', size: size('shoulder'),
    note: 'An X-ray of a normal shoulder. Bone looks white.',
    about: 'A ball-and-socket joint. The socket here is shallow, so the arm can move very freely.',
    labels: [
      { id: 'ball', name: 'Ball', at: [400, 380], text: 'The rounded head of the upper arm bone.' },
      { id: 'socket', name: 'Socket', at: [590, 420], text: 'A shallow hollow on the shoulder blade.' },
      { id: 'arm', name: 'Upper arm bone', at: [365, 900], text: 'The long bone between shoulder and elbow.' },
      { id: 'gap', name: 'Dark gap', at: [560, 330], text: 'Cartilage covers the bone ends. X-rays pass through it, so it looks like a gap.' },
    ],
  }),
  slide({
    id: 'knee', title: 'Knee X-ray', mag: 'X-ray, side view', image: '/img/knee.webp', size: size('knee'),
    note: 'An X-ray of a normal knee from the side.',
    about: 'A hinge joint: the lower leg swings backwards and forwards.',
    labels: [
      { id: 'thigh', name: 'Thigh bone', at: [500, 180], text: 'The big bone above the knee.' },
      { id: 'cap', name: 'Knee cap', at: [140, 550], text: 'A small bone at the front of the knee.' },
      { id: 'shin', name: 'Shin bone', at: [490, 1000], text: 'The thicker bone of the lower leg.' },
      { id: 'gap', name: 'Space in the joint', at: [440, 738], text: 'Cartilage lies here. It hardly shows on an X-ray.' },
    ],
  }),
  slide({
    id: 'hand', title: 'Hand X-ray', mag: 'X-ray', image: '/img/hand.webp', size: size('hand'),
    note: 'An X-ray of a normal hand. The letters were put on by the X-ray department.',
    about: 'Many small bones and many joints let the hand bend into all kinds of shapes.',
    labels: [
      { id: 'wrist', name: 'Wrist bones', at: [370, 1115], text: 'A cluster of small bones.' },
      { id: 'palm', name: 'Palm bone', at: [545, 735], text: 'One long thin bone for each finger and thumb.' },
      { id: 'finger', name: 'Finger bone', at: [455, 330], text: 'Short bones joined end to end.' },
      { id: 'joint', name: 'Finger joint', at: [440, 462], text: 'Where two bones meet. This one bends like a hinge.' },
    ],
  }),
];

const pic = (name: keyof typeof SIZES, caption: string) => ({ image: `/img/${name}.webp`, size: size(name), note: caption });
export const QUIZ: Question[] = [
  { ...pic('skull', 'A human skull.'), q: 'What does the skull mainly protect?', options: ['Lungs', 'Heart', 'Brain', 'Stomach'], answer: 2, why: 'The skull is a bony box round the brain.', page: 'parts' },
  { ...pic('knee', 'A side X-ray of a knee.'), q: 'Which kind of joint is the knee?', options: ['Hinge', 'Ball-and-socket', 'Pivot', 'Fixed'], answer: 0, why: 'The knee bends and straightens in one direction, like a door.', page: 'joints' },
  { ...pic('shoulder', 'An X-ray of a shoulder.'), mark: [400, 380], q: 'The marked rounded end sits in a hollow. What kind of joint is this?', options: ['Hinge', 'Fixed', 'Pivot', 'Ball-and-socket'], answer: 3, why: 'A ball in a socket can move in many directions.', page: 'joints' },
  { ...pic('skull', 'A human skull.'), mark: [436, 180], q: 'What are the joints between these top bones like?', options: ['They swing freely', 'They do not move', 'They only turn round', 'They bend like a hinge'], answer: 1, why: 'These are fixed joints.', page: 'joints' },
  { ...pic('skull', 'A human skull.'), q: 'Which joint lets you turn your head from side to side?', options: ['A pivot joint in the neck', 'A hinge joint in the elbow', 'A fixed joint in the skull', 'A ball-and-socket joint in the hip'], answer: 0, why: 'The top neck bone turns round the one below it.', page: 'joints' },
  { ...pic('cartilage', 'A real microscope photo.'), q: 'This tissue is softer than bone and can bend. What is it?', options: ['Muscle', 'Blood', 'Cartilage', 'Nerve'], answer: 2, why: 'This is cartilage: cells set apart in a firm, smooth material.', page: 'microscope' },
  { ...pic('hand', 'An X-ray of a hand.'), q: 'Which parts work together to let you move?', options: ['Bones only', 'Bones, cartilage and muscles', 'Skin and hair', 'Lungs and stomach'], answer: 1, why: 'Bones, cartilage and muscles work together for movement.', page: 'parts' },
  { ...pic('bone', 'A slice of compact bone.'), q: 'Which helps your bones to grow well?', options: ['Staying still all day', 'Sitting bent over', 'Skipping meals', 'Foods with calcium and protein'], answer: 3, why: 'Calcium and protein foods help bones grow.', page: 'parts' },
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D skeleton: BodyParts3D 4.0 bones, teeth, gums, rib cartilages and discs (as prepared for the skeletal anatomy lab: smoothed, shading added; some parts left out and file made smaller for this lesson)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'coccyx', what: 'Tail bone of the 3D skeleton: 3D Reference Organ Set for Female v1.5 (HuBMAP), placed on this skeleton', by: 'Kristen Browne and Heidi Schlehlein', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM352.BTSQ.586' },
  { id: 'bone', what: 'Connective Tissue Compact Bone (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0', url: commons('Connective_Tissue_Compact_Bone_(41068141944).jpg') },
  { id: 'cartilage', what: 'Connective Tissue Hyaline Cartilage (resized)', by: 'Berkshire Community College Bioscience Image Library', licence: 'CC0', url: commons('Connective_Tissue_Hyaline_Cartilage_(26989336187).jpg') },
  { id: 'skull', what: 'Human skull (cropped, resized)', by: 'Chris Dodds', licence: 'CC BY-SA 2.0', url: commons('Human_skull.jpg') },
  { id: 'shoulder', what: 'Grashey view X-ray of a normal shoulder (resized)', by: 'Mikael Häggström, M.D.', licence: 'CC0', url: commons('Anteroposterior_glenoid_(Grashey_view)_X-ray_of_a_normal_shoulder.jpg') },
  { id: 'knee', what: 'X-ray of a normal knee by lateral projection (resized)', by: 'Mikael Häggström, M.D.', licence: 'CC0', url: commons('X-ray_of_a_normal_knee_by_lateral_projection.jpg') },
  { id: 'hand', what: 'X-ray of normal hand by dorsoplantar projection (resized)', by: 'Mikael Häggström, M.D.', licence: 'CC0', url: commons('X-ray_of_normal_hand_by_dorsoplantar_projection.jpg') },
];

export const content: LessonContent = { name: 'The Skeleton', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
