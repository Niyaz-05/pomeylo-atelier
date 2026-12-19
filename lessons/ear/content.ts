/**
 * Words, labels and parts for the Ear lesson, in school language.
 * Facts: docs/SYLLABUS.md, section 19. The ear's structure is NOT confirmed from an official source: see NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';

export const PAGES: PageInfo[] = [
  { id: 'parts', label: 'Parts', icon: 'parts', title: 'The parts of the ear', goal: 'By the end you can name the main parts of the ear.' },
  { id: 'path', label: 'Sound', icon: 'works', title: 'The path of sound', goal: 'By the end you can follow a sound from the air to the brain.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'The ear, close up', goal: 'By the end you can spot the eardrum, the tiny bones and the cochlea.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

/* Real-tissue colours. */
const skin: TissueLook = { color: '#c9907a', roughness: 0.55, clearcoat: 0.25, sheen: 0.4, sheenColor: '#ffd6c4', rim: 0.2, rimColor: '#ff9a80', ao: 0.8, mottle: 0.2, mottleTint: '#b06c5a' };
const canalSkin: TissueLook = { ...skin, color: '#bd7e6d', clearcoat: 0.45 };
const drum: TissueLook = { color: '#b9aaa4', roughness: 0.28, clearcoat: 0.85, rim: 0.35, rimColor: '#ffe6dc', ao: 0.5, mottle: 0.25, mottleTint: '#a8807a' };
const bone: TissueLook = { color: '#e2d2ae', roughness: 0.5, clearcoat: 0.3, rim: 0.2, rimColor: '#fff0cc', ao: 0.85, mottle: 0.2, mottleTint: '#bfa77c' };
const shell: TissueLook = { ...bone, color: '#d3b089', mottleTint: '#a9825f' };
const nerve: TissueLook = { color: '#e6c35c', roughness: 0.42, clearcoat: 0.5, rim: 0.25, rimColor: '#ffe9a0', ao: 0.7, mottle: 0.2, mottleTint: '#c39a3c' };
const balance: TissueLook = { ...shell, color: '#b89a8c', mottleTint: '#8f6e66' };

const PART: Record<string, ModelPart> = {
  pinna: { id: 'pinna', name: 'Outer ear (pinna)', nodes: ['auricle'], look: skin, text: 'The part you can see. Its shape collects sound and guides it into the ear canal.' },
  canal: { id: 'canal', name: 'Ear canal', nodes: ['ear-canal-cartilage', 'ear-canal-bone'], look: canalSkin, text: 'A short tube that carries sound from the outer ear to the eardrum.' },
  eardrum: {
    id: 'eardrum', name: 'Eardrum', nodes: ['tympanic-membrane'], look: drum, text: 'A thin sheet stretched across the end of the canal. Sound makes it vibrate.',
    real: { image: '/img/eardrum.webp', size: [1000, 1000], at: [370, 580], from: 'a healthy eardrum seen down the canal', span: 620 },
  },
  bones: {
    id: 'bones', name: 'Tiny bones (ossicles)', nodes: ['malleus', 'incus', 'stapes'], look: bone, text: 'Hammer, anvil and stirrup. They pass the vibrations on and make them stronger.',
    real: { image: '/img/ossicles.webp', size: [912, 592], at: [465, 280], from: 'the three bones taken out of an ear', span: 520 },
  },
  cochlea: {
    id: 'cochlea', name: 'Cochlea', nodes: ['cochlea', 'scala-vestibuli', 'scala-media', 'scala-tympani', 'basilar-membrane', 'oval-window', 'round-window'], look: shell,
    text: 'A coil like a snail shell, full of liquid. Receptors in it turn vibrations into nerve signals.',
    real: { image: '/img/cochlea.webp', size: [1264, 870], at: [700, 450], from: 'a stained slice through a cochlea', span: 900 },
  },
  nerve: { id: 'nerve', name: 'Auditory nerve', nodes: ['cochlear-nerve', 'vestibulocochlear-nerve'], look: nerve, text: 'Takes signals to the brain. The fore-brain handles hearing.' },
  balance: {
    id: 'balance', name: 'Balance loops', beyond: true, look: balance,
    nodes: ['vestibule', 'utricle', 'saccule', 'anterior-canal', 'posterior-canal', 'lateral-canal', 'anterior-ampulla', 'posterior-ampulla', 'lateral-ampulla', 'endolymphatic-sac', 'vestibular-nerve'],
    text: 'Semicircular canals: for balance, not hearing.',
  },
};
const parts = (...ids: string[]) => ids.map((id) => PART[id]!);
const url = '/models/ear.glb';

export const MODELS: Record<string, ModelData> = {
  ear: {
    url, rest: 'hide', parts: parts('pinna', 'canal', 'eardrum', 'bones', 'cochlea', 'nerve'),
    views: [{ id: 'whole', label: 'In the head', list: ['pinna', 'canal'], note: 'A right ear in a see-through head, with a window in the skull. Head, skull and outer ear: real anatomy data. Canal and inner parts: modelled.' }],
  },
  inner: {
    url, rest: 'hide', parts: parts('eardrum', 'bones', 'cochlea', 'nerve', 'balance'),
    views: [{ id: 'inside', label: 'Close up', note: 'Through the window in the skull bone. The canal and inner parts are a teaching model: shapes are simplified.' }],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'eardrum', title: 'The eardrum', mag: 'ear doctor’s view', image: '/img/eardrum.webp', size: [1000, 1000],
    note: 'A healthy left eardrum in a living person, photographed down the ear canal.',
    about: 'The eardrum is so thin that you can see a little of what lies behind it. One of the tiny bones is attached to it.',
    labels: [
      { id: 'drum', name: 'Eardrum', at: [420, 640], text: 'The thin sheet that vibrates when sound reaches it.' },
      { id: 'handle', name: 'Handle of the hammer bone', at: [238, 515], text: 'The first tiny bone is fixed to the eardrum, so it moves when the drum moves.' },
      { id: 'shine', name: 'Shiny spot', at: [258, 688], text: 'Only the lamp of the instrument reflecting from the tight surface.' },
      { id: 'skin', name: 'Skin of the ear canal', at: [735, 385], text: 'The wall of the tube that leads to the eardrum.' },
    ],
  }),
  slide({
    id: 'ossicles', title: 'Three tiny bones', mag: 'close-up photo', image: '/img/ossicles.webp', size: [912, 592],
    note: 'Real human ear bones. The yellow words are part of the original photo; you do not need to learn them.',
    about: 'These are the ossicles: hammer, anvil and stirrup. Each is only a few millimetres long.',
    labels: [
      { id: 'hammer', name: 'Hammer (malleus)', at: [420, 195], text: 'Joined to the eardrum. It passes the vibration to the anvil.' },
      { id: 'anvil', name: 'Anvil (incus)', at: [535, 225], text: 'The middle bone. It passes the vibration to the stirrup.' },
      { id: 'stirrup', name: 'Stirrup (stapes)', at: [447, 425], text: 'The smallest one. It pushes on the entrance of the cochlea.' },
    ],
  }),
  slide({
    id: 'cochlea', title: 'Slice of a cochlea', mag: 'light microscope', image: '/img/cochlea.webp', size: [1264, 870],
    note: 'One turn of a cochlea cut across, with pink dye. The source does not say whose cochlea it is.',
    about: 'The coiled tube has channels filled with liquid. Vibrations in the liquid move the receptor cells.',
    labels: [
      { id: 'channel', name: 'Channel filled with liquid', at: [700, 135], text: 'It looks empty on the slide. In life it holds liquid that carries the vibration.' },
      { id: 'receptors', name: 'Where the receptor cells sit', at: [850, 555], text: 'The strip of cells (organ of Corti) that turns movement into nerve signals.', beyond: true },
      { id: 'nerve', name: 'Nerve tissue', at: [255, 650], text: 'Nerve cells and fibres that take the signals towards the brain.' },
      { id: 'bone', name: 'Bone', at: [1180, 430], text: 'The cochlea is a hollow coil inside hard bone.' },
    ],
  }),
  slide({
    id: 'hair-cells', title: 'Hearing receptor cells', mag: 'electron microscope', image: '/img/hair-cells.webp', size: [625, 764], beyond: true,
    note: 'The top of the receptor strip in a mouse. Electron pictures have no colour. The letters are from the original research figure.',
    about: 'Receptor cells in the cochlea carry tiny bristles, so they are called hair cells. When the bristles bend, the cell sends a signal.',
    labels: [
      { id: 'inner', name: 'Row of inner hair cells', at: [300, 92], text: 'One row of bristle tufts. These cells send most of the signals to the brain.', beyond: true },
      { id: 'outer', name: 'Rows of outer hair cells', at: [245, 365], text: 'Three rows with V-shaped tufts of bristles.', beyond: true },
      { id: 'support', name: 'Supporting cells', at: [250, 235], text: 'Flat tops of cells that hold the hair cells in place.', beyond: true },
    ],
  }),
];

const q = (question: Question) => question;
const drumPic = { image: '/img/eardrum.webp', size: [1000, 1000] as [number, number], note: 'A healthy eardrum.' };
const bonePic = { image: '/img/ossicles.webp', size: [912, 592] as [number, number], note: 'Real ear bones. The yellow words are part of the original photo.' };
const cochleaPic = { image: '/img/cochlea.webp', size: [1264, 870] as [number, number], note: 'A slice through a cochlea.' };
const hairPic = { image: '/img/hair-cells.webp', size: [625, 764] as [number, number], note: 'Receptor cells of a mouse’s cochlea.' };
export const QUIZ: Question[] = [
  q({ ...drumPic, q: 'What does the outer ear (pinna) do?', options: ['Makes nerve signals', 'Keeps balance', 'Collects sound and guides it into the ear canal', 'Makes the vibrations into liquid'], answer: 2, why: 'The shape of the pinna collects sound and leads it to the canal.', page: 'parts' }),
  q({ ...drumPic, mark: [420, 640], q: 'What happens to the marked sheet when sound reaches it?', options: ['It vibrates', 'It melts', 'It spins round', 'Nothing at all'], answer: 0, why: 'This is the eardrum. Sound makes it vibrate.', page: 'path' }),
  q({ ...hairPic, q: 'Sound is made by…', options: ['light', 'heat', 'smell', 'vibrations'], answer: 3, why: 'Every sound starts with something vibrating.', page: 'path' }),
  q({ ...hairPic, q: 'Can sound travel through completely empty space (a vacuum)?', options: ['Yes, faster than in air', 'No, it needs a material to travel through', 'Yes, but only loud sound', 'Only at night'], answer: 1, why: 'Sound needs a medium, such as air, water or a solid.', page: 'path' }),
  q({ ...bonePic, q: 'What do these three tiny bones do?', options: ['Pass on the vibrations and make them stronger', 'Hold up the head', 'Make ear wax', 'Send air to the lungs'], answer: 0, why: 'The ossicles carry the vibration from the eardrum to the cochlea.', page: 'parts' }),
  q({ ...cochleaPic, q: 'Which part turns vibrations into nerve signals?', options: ['Pinna', 'Ear canal', 'Cochlea', 'Eardrum'], answer: 2, why: 'Receptor cells inside the cochlea make the nerve signals.', page: 'microscope' }),
  q({ ...cochleaPic, q: 'What carries the signals from the cochlea to the brain?', options: ['The ear canal', 'The auditory nerve', 'A blood vessel', 'The eardrum'], answer: 1, why: 'The auditory nerve takes the signals to the brain.', page: 'path' }),
  q({ ...bonePic, q: 'A sound of 30,000 Hz is played. Can a person hear it?', options: ['Yes, as a very loud sound', 'Yes, as a low sound', 'Only with the eyes closed', 'No, it is above the human range (ultrasound)'], answer: 3, why: 'People hear about 20 Hz to 20,000 Hz. Higher than that is ultrasound.', page: 'path' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D ear: outer ear from BodyParts3D 4.0 (mirrored and smoothed); ear canal, eardrum, ossicles, inner ear and nerves modelled for the ear anatomy lab from standard adult sizes; shading added; skull window cut', by: '© The Database Center for Life Science; ear anatomy lab', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'head', what: 'See-through head and neck: BodyParts3D 4.0 skin (head only, its own outer ear left out)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html' },
  { id: 'eardrum', what: 'Normal Left Tympanic Membrane (cropped, resized)', by: 'Michael Hawke MD', licence: 'CC BY-SA 4.0', url: commons('Normal_Left_Tympanic_Membrane.jpg') },
  { id: 'ossicles', what: 'Slide1ghe: the ear bones (format changed)', by: 'Anatomist90', licence: 'CC BY-SA 3.0', url: commons('Slide1ghe.JPG') },
  { id: 'cochlea', what: '1427 Cochlea Micrograph (viewer toolbar and inset cropped off)', by: 'OpenStax College', licence: 'CC BY 3.0', url: commons('1427_Cochlea_Micrograph.jpg') },
  { id: 'hair-cells', what: 'The organ of Corti of the mouse (panel A only, cropped)', by: 'Taylor RR, Jagger DJ, Forge A', licence: 'CC BY 4.0', url: commons('The_organ_of_Corti_of_the_mouse.png') },
];

export const content: LessonContent = { name: 'The Ear', pages: PAGES, credits: CREDITS, models: MODELS, slides: SLIDES, quiz: QUIZ, differences: DIFFERENCES };
