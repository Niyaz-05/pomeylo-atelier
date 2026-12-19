/**
 * Words, labels and parts for the Eye lesson, in school language with the book term in brackets.
 * Facts: docs/SYLLABUS.md, section 18. Items for a teacher: NOTES.md.
 */
import { DIFFERENCES } from './differences';
import type { CompareView, Credit, LessonContent, ModelData, ModelPart, PageInfo, Question, Slide } from '../../src/engine/types';
import type { TissueLook } from '../../src/engine/three/tissue';

export const PAGES: PageInfo[] = [
  { id: 'eye', label: 'Eye', icon: 'parts', title: 'The eyeball', goal: 'By the end you can name the front parts of the eye and the nerve behind it.' },
  { id: 'inside', label: 'Inside', icon: 'layers', title: 'Inside the eye', goal: 'By the end you can follow light from the cornea to the retina.' },
  { id: 'see', label: 'Seeing', icon: 'works', title: 'How we focus', goal: 'By the end you can say how the eye focuses and what glasses do.' },
  { id: 'microscope', label: 'Microscope', short: 'Zoom', icon: 'microscope', title: 'The eye, close up', goal: 'By the end you can find the retina and the optic nerve.' },
  { id: 'cataract', label: 'Compare', icon: 'compare', title: 'Cataract', goal: 'By the end you can say what a cataract is and how it is treated.' },
  { id: 'quiz', label: 'Quiz', icon: 'quiz', title: 'Check yourself', goal: 'Answer 8 questions and see what to revise.' },
];

const wet: TissueLook = { color: '#e9ded2', roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.15, sheen: 0.2, rim: 0.2, rimColor: '#ffd9c8', ao: 0.6, mottle: 0.12, mottleTint: '#d8b8a8' };
const look = (color: string, more: Partial<TissueLook> = {}): TissueLook => ({ ...wet, color, ...more });
const muscle = look('#93403a', { roughness: 0.45, mottle: 0.35, mottleTint: '#6a2a28', ao: 0.8 });
const nerve = look('#d9c48f', { roughness: 0.55, clearcoat: 0.35, mottle: 0.3, mottleTint: '#b59a66' });
const bone = look('#d8c9a6', { roughness: 0.75, clearcoat: 0.1, rim: 0.1, mottle: 0.35, mottleTint: '#b8a27c', ao: 0.9 });
const iris = look('#6b4a26', { roughness: 0.45, mottle: 0.7, mottleTint: '#3a2614' });
const sclera = look('#e6ddd0', { mottle: 0.2, mottleTint: '#d3a294' });

const irisPhoto: ModelPart['real'] = { image: '/img/iris.webp', size: [1100, 985], at: [364, 500], span: 750, from: 'a person’s iris and pupil' };
const corneaPhoto: ModelPart['real'] = { image: '/img/cornea-side.webp', size: [914, 654], at: [345, 375], span: 480, from: 'an eye seen from the side' };
const fundus = (at: [number, number], span: number): ModelPart['real'] => ({ image: '/img/fundus.webp', size: [900, 630], at, span, from: 'a retina seen through the pupil' });
const nervePhoto: ModelPart['real'] = { image: '/img/nerve.webp', size: [1600, 1067], at: [420, 560], span: 1000, from: 'optic nerve, microscope, dyed' };

const SOCKET_ONLY: ModelPart[] = [
      { id: 'tears', name: 'Tear gland and drain', beyond: true, nodes: ['lacrimal-gland', 'lacrimal-sac', 'lacrimal-canaliculi', 'nasolacrimal-duct'], look: look('#d99a8a', { mottle: 0.5, mottleTint: '#a8605a' }), text: 'The gland makes tears. The tears drain away through fine tubes into the nose.' },
      { id: 'socket', name: 'Bony socket (orbit)', beyond: true, nodes: ['trochlea', 'frontal-bone', 'sphenoid-bone', 'ethmoid-bone', 'maxilla', 'zygomatic-bone', 'lacrimal-bone', 'palatine-bone', 'nasal-bone'], look: bone, text: 'Skull bones make a deep cup that protects the eyeball.' },
];

export const MODELS: Record<string, ModelData> = {
  outside: {
    url: '/models/eye.glb', rest: 'hide',
    parts: [
      { id: 'cornea', name: 'Cornea (clear front)', nodes: ['cornea'], look: look('#cfe4ee', { roughness: 0.08, clearcoat: 1 }), real: corneaPhoto, text: 'The clear front bulge. Light enters here, and most of the bending of light happens here.' },
      { id: 'iris', name: 'Iris (coloured ring)', nodes: ['iris'], look: iris, real: irisPhoto, text: 'A coloured ring of muscle. It changes the size of the pupil to control how much light gets in.' },
      { id: 'pupil', name: 'Pupil (the opening)', nodes: ['lens'], look: look('#0c0807', { roughness: 0.1, clearcoat: 1, mottle: 0, rim: 0 }), real: irisPhoto, text: 'The opening in the middle of the iris. It looks black. Behind it is the eye lens.' },
      { id: 'sclera', name: 'White of the eye (sclera)', beyond: true, nodes: ['sclera', 'limbus'], look: sclera, text: 'The tough white wall of the eyeball. The eyeball is about 2.3 cm across.' },
      { id: 'nerve', name: 'Optic nerve', nodes: ['optic-nerve'], look: nerve, real: nervePhoto, text: 'It carries electrical signals from the retina to the brain.' },
      { id: 'muscles', name: 'Muscles that turn the eye', beyond: true, nodes: ['lateral-rectus', 'medial-rectus', 'superior-rectus', 'inferior-rectus', 'superior-oblique', 'inferior-oblique'], look: muscle, text: 'Six muscles pull the eyeball, so you can look around without moving your head.' },
    ],
    views: [
      { id: 'front', label: 'Front', from: [-0.22, 0.12, 1], ghost: ['cornea'], note: 'A model of a real human right eye, without eyelids. The clear cornea is drawn see-through.' },
      { id: 'side', label: 'From the side', from: [-1, 0.35, 0.15], hide: ['pupil'], list: ['cornea', 'iris', 'sclera', 'nerve', 'muscles'], note: 'The same eye from the side: the cornea bulges in front, the optic nerve leaves at the back.' },
    ],
  },
  socket: {
    url: '/models/eye.glb', rest: 'hide',
    parts: [],
    views: [
      { id: 'socket', label: 'In its socket', from: [-0.45, 0.12, 1], note: 'The eye in its bony socket (the bone is trimmed round it), with the tear gland. Eyelids, skin and fat are not drawn.' },
    ],
  },
  cut: {
    url: '/models/eye-cut.glb', rest: 'hide',
    parts: [
      { id: 'cornea', name: 'Cornea', nodes: ['cornea', 'face-cornea', 'limbus', 'face-limbus'], look: look('#a9cfe0', { roughness: 0.1, clearcoat: 1 }), real: corneaPhoto, text: 'The clear front bulge. Light enters here and is bent the most here.' },
      { id: 'iris', name: 'Iris', nodes: ['iris', 'face-iris'], look: iris, real: irisPhoto, text: 'The coloured muscular ring. The gap in its middle is the pupil, which lets light through.' },
      { id: 'lens', name: 'Eye lens', nodes: ['lens', 'face-lens'], look: look('#e8d9a0', { roughness: 0.08, clearcoat: 1, mottle: 0.05 }), text: 'A clear lens (crystalline lens) behind the iris. It makes the fine change in focus.' },
      { id: 'ciliary', name: 'Ciliary muscles', nodes: ['ciliary-muscle', 'face-ciliary-muscle', 'ciliary-body', 'face-ciliary-body', 'ciliary-processes', 'face-ciliary-processes', 'zonule', 'face-zonule'], look: muscle, text: 'A ring of muscle round the lens. It changes the shape of the lens: thin for far things, thick for near ones.' },
      { id: 'retina', name: 'Retina', nodes: ['retina', 'face-retina', 'macula', 'face-macula', 'fovea', 'face-fovea'], look: look('#d0693f', { mottle: 0.3, mottleTint: '#a8432c' }), real: fundus([450, 480], 380), text: 'The light-sensitive screen. A real, upside-down image forms here, and its cells send electrical signals.' },
      { id: 'sclera', name: 'Wall (sclera)', beyond: true, nodes: ['sclera', 'face-sclera', 'choroid', 'face-choroid'], look: sclera, text: 'The tough white wall keeps the eyeball’s shape. A layer with blood vessels (choroid) lines it.' },
      { id: 'blind', name: 'Blind spot', beyond: true, nodes: ['optic-disc', 'face-optic-disc'], look: look('#f0d9a8'), real: fundus([135, 250], 260), text: 'Where the optic nerve leaves. There are no light-sensing cells here (optic disc).' },
      { id: 'nerve', name: 'Optic nerve', nodes: ['optic-nerve', 'face-optic-nerve'], look: nerve, real: nervePhoto, text: 'It takes the signals from the retina to the brain.' },
      { id: 'jelly', name: 'Clear fillings (humours)', beyond: true, nodes: ['vitreous', 'face-vitreous', 'aqueous-humour', 'face-aqueous-humour'], look: look('#bfe0ea', { roughness: 0.1 }), text: 'A watery liquid in front of the lens and a clear jelly behind it.' },
    ],
    views: [
      { id: 'cut', label: 'Cut open', from: [0.04, 0.12, 1], ghost: ['jelly'], list: ['cornea', 'iris', 'lens', 'ciliary', 'retina', 'sclera', 'blind', 'nerve'], note: 'A model of a real human eye cut level through the middle, seen from above. Front on the left. The clear fillings are see-through.' },
      { id: 'tilted', label: 'Look inside', from: [-0.15, 0.75, 0.65], ghost: ['jelly'], list: ['retina', 'blind', 'lens', 'iris', 'ciliary'], note: 'The same cut eye, tipped so that you can look into the cup of the retina.' },
    ],
  },
};

const slide = (s: Slide) => s;
export const SLIDES: Slide[] = [
  slide({
    id: 'retina', title: 'Retina', mag: 'light microscope', image: '/img/retina.webp', size: [1600, 1067],
    note: 'A slice of retina, with dye. Light reaches it from the top. The white gap is where the layers came apart when the slice was made.',
    about: 'The retina is a thin sheet of several layers of cells. Its light-sensing cells send signals on towards the optic nerve.',
    labels: [
      { id: 'fibres', name: 'Nerve fibres', at: [620, 200], beyond: true, text: 'Fine fibres that run along the retina and gather into the optic nerve.' },
      { id: 'cells', name: 'Layers of cells', at: [900, 525], text: 'Each dark dot is the nucleus of a cell.' },
      { id: 'sensors', name: 'Light-sensing tips (rods and cones)', at: [900, 625], beyond: true, text: 'These tips catch the light. Light passes through the other layers to reach them.' },
      { id: 'dark', name: 'Dark pigment layer', at: [900, 762], beyond: true, text: 'A layer with dark colouring that soaks up spare light.' },
      { id: 'vessel', name: 'Blood vessel', at: [560, 930], text: 'It is full of red blood cells.' },
    ],
  }),
  slide({
    id: 'nerve', title: 'Where the optic nerve leaves', mag: 'light microscope', image: '/img/nerve.webp', size: [1600, 1067],
    note: 'A slice through the back of an eye, with dye.',
    about: 'At this place the retina stops and its nerve fibres turn out of the eye as the optic nerve. This is the blind spot.',
    labels: [
      { id: 'nerve', name: 'Optic nerve', at: [260, 640], text: 'Nerve fibres leaving the eye for the brain.' },
      { id: 'retina', name: 'Retina', at: [1200, 240], text: 'The light-sensitive layers. They end where the nerve begins.' },
      { id: 'wall', name: 'Tough wall of the eye (sclera)', at: [1320, 720], beyond: true, text: 'The strong outer coat, dyed pink.' },
      { id: 'vessel', name: 'Blood vessel', at: [1240, 665], text: 'A vessel cut across.' },
    ],
  }),
  slide({
    id: 'cornea', title: 'Edge of the cornea (pig)', mag: 'light microscope', image: '/img/cornea.webp', size: [1600, 1200],
    note: 'A slice of a pig’s eye where the white wall (left) meets the clear cornea (right), with dye. The small dark specks are dirt on the slide.',
    about: 'The cornea is made of flat, regular sheets, covered by a thin skin of cells.',
    labels: [
      { id: 'cornea', name: 'Body of the cornea', at: [1090, 780], text: 'Many thin sheets lying flat on one another. In a living eye this is clear.' },
      { id: 'skin', name: 'Surface cells', at: [1228, 545], text: 'A thin covering of cells on the front.' },
      { id: 'sclera', name: 'Start of the white wall', at: [170, 330], beyond: true, text: 'The tough white coat (sclera) carries on from here.' },
    ],
  }),
  slide({
    id: 'fundus', title: 'Retina through the pupil', mag: 'eye camera', image: '/img/fundus.webp', size: [900, 630],
    note: 'A photo of a healthy retina in a living person, taken through the pupil. It is not a microscope picture.',
    about: 'A doctor can look through the pupil and see the retina and its blood vessels.',
    labels: [
      { id: 'disc', name: 'Where the optic nerve leaves (blind spot)', at: [122, 250], beyond: true, text: 'The pale round patch. It has no light-sensing cells.' },
      { id: 'spot', name: 'Yellow spot', at: [440, 314], beyond: true, text: 'The darker middle area that sees fine detail.' },
      { id: 'vessel', name: 'Blood vessel', at: [275, 147], text: 'Vessels spread out from the pale patch.' },
      { id: 'retina', name: 'Retina', at: [610, 450], text: 'The light-sensitive screen at the back of the eye.' },
    ],
  }),
];

export const COMPARE: CompareView[] = [
  {
    id: 'cataract', title: 'Before and after cataract surgery', heads: ['Cataract', 'After surgery'],
    left: { name: 'Cloudy lens (cataract)', image: '/img/cataract.webp', size: [536, 442] },
    right: { name: 'After surgery', image: '/img/cataract-after.webp', size: [590, 442] },
    note: 'Two real photos taken with an eye doctor’s lamp. The bright upright stripes are the lamp’s narrow beam.',
    rows: [
      { what: 'The lens', a: 'Cloudy', b: 'The cataract has been removed by surgery' },
      { what: 'Light going in', a: 'Blocked and scattered', b: 'Passes through again' },
      { what: 'Seeing', a: 'Misty or dim', b: 'Usually much clearer', beyond: true },
      { what: 'What is inside', a: 'The eye’s own lens', b: 'Usually a small artificial lens', beyond: true },
    ],
  },
];

const q = (question: Question) => question;
export const QUIZ: Question[] = [
  q({ q: 'Where does most of the bending of light happen?', image: '/img/cornea-side.webp', size: [914, 654], note: 'An eye from the side.', options: ['At the retina', 'At the optic nerve', 'At the cornea', 'At the iris'], answer: 2, why: 'The clear front bulge, the cornea, bends light the most. The lens fine-tunes.', page: 'eye' }),
  q({ q: 'What does the iris do?', image: '/img/iris.webp', size: [1100, 985], note: 'A person’s eye.', options: ['Changes the size of the pupil to control light', 'Sends signals to the brain', 'Makes tears', 'Turns the eyeball'], answer: 0, why: 'The iris is a muscular ring round the pupil.', page: 'eye' }),
  q({ q: 'On which part does the image form?', image: '/img/fundus.webp', size: [900, 630], note: 'The back of an eye, seen through the pupil.', options: ['Cornea', 'Iris', 'Pupil', 'Retina'], answer: 3, why: 'A real, upside-down image forms on the retina.', page: 'inside' }),
  q({ q: 'What carries signals from the eye to the brain?', image: '/img/nerve.webp', size: [1600, 1067], mark: [260, 640], note: 'A slice through the back of an eye.', options: ['A blood vessel', 'The optic nerve', 'The ciliary muscle', 'The lens'], answer: 1, why: 'The optic nerve takes electrical signals from the retina to the brain.', page: 'microscope' }),
  q({ q: 'You look from a far hill to a book close to you. What happens to your eye lens?', image: '/img/iris.webp', size: [1100, 985], note: 'The lens sits behind the pupil.', options: ['It becomes thinner', 'It moves to the back of the eye', 'It becomes thicker', 'Nothing changes'], answer: 2, why: 'The ciliary muscles let the lens become thick for near things (accommodation).', page: 'see' }),
  q({ q: 'A near-sighted eye forms the image of far things in front of the retina. Which lens corrects it?', image: '/img/fundus.webp', size: [900, 630], note: 'A retina.', options: ['A concave lens', 'A convex lens', 'A flat piece of glass', 'No lens can help'], answer: 0, why: 'A concave lens spreads the rays a little, so they meet further back.', page: 'see' }),
  q({ q: 'About how close can a usual young eye see clearly (the near point)?', image: '/img/cornea-side.webp', size: [914, 654], note: 'An eye from the side.', options: ['2.5 mm', '2.5 m', '25 m', '25 cm'], answer: 3, why: 'The normal near point is about 25 cm.', page: 'see' }),
  q({ q: 'What is a cataract?', image: '/img/cataract.webp', size: [536, 442], note: 'An eye lit by a doctor’s lamp.', options: ['A torn iris', 'A clouded eye lens', 'A dry cornea', 'A blocked tear drain'], answer: 1, why: 'A cataract is a clouded lens. It is treated by surgery.', page: 'cataract' }),
];

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
export const CREDITS: Credit[] = [
  { id: 'model', what: '3D eyeball (cornea, iris, lens, wall, retina and inner parts): HuBMAP Human Reference Atlas eye, v1.3, as prepared for the eye anatomy lab (selected, cut level through the middle, cut faces filled, shading added)', by: 'Kristen Browne, Heidi Schlehlein and HRA contributors', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM632.KTDP.379' },
  { id: 'muscles', what: '3D eye muscles and optic nerve: HuBMAP 3D Reference Organ Set for Female v1.5', by: 'Kristen Browne, Heidi Schlehlein and HRA contributors', licence: 'CC BY 4.0', url: 'https://doi.org/10.48539/HBM352.BTSQ.586' },
  { id: 'socket', what: '3D eye socket bones, tear gland and tear drain: BodyParts3D 4.0 (fitted to the eye; skull bones trimmed round the socket)', by: '© The Database Center for Life Science', licence: 'CC BY 4.0', url: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html' },
  { id: 'iris', what: 'Iris Macro, Eye close-up (cropped, resized)', by: 'Matt Ming', licence: 'CC BY 2.0', url: commons('Iris_Macro,_Eye_close-up_(11622304153).jpg') },
  { id: 'cornea-side', what: 'Mairead cropped (resized)', by: 'Paul Savage', licence: 'CC BY 2.0', url: commons('Mairead_cropped.png') },
  { id: 'retina', what: 'Retina, intermediate magnification (resized)', by: 'Librepath', licence: 'CC BY-SA 3.0', url: commons('Retina_--_intermed_mag.jpg') },
  { id: 'nerve', what: 'Optic nerve head and retina, low magnification (resized)', by: 'Librepath', licence: 'CC BY-SA 3.0', url: commons('Optic_nerve_head_and_retina_--_low_mag.jpg') },
  { id: 'cornea', what: 'Corneal limbus of a pig (resized)', by: 'Afrodriguezg', licence: 'CC BY-SA 3.0', url: commons('Limbo_esclerocorneal_(corneal_limbus).jpg') },
  { id: 'fundus', what: 'Fundus photograph, normal retina', by: 'National Eye Institute, NIH', licence: 'Public domain', url: commons('Fundus_photograph-normal_retina_EDA06.JPG') },
  { id: 'cataract', what: 'Cataract before surgery (cut out of a before-and-after picture, resized)', by: 'wpotthoff', licence: 'CC BY-SA 4.0', url: commons('Cataract_Before_%26_After_Cataract_Surgery.png') },
  { id: 'cataract-after', what: 'The same picture, after surgery (cut out, resized)', by: 'wpotthoff', licence: 'CC BY-SA 4.0', url: commons('Cataract_Before_%26_After_Cataract_Surgery.png') },
];

export const content: LessonContent = { name: 'The Eye', pages: PAGES, credits: CREDITS, slides: SLIDES, compare: COMPARE, quiz: QUIZ, models: MODELS, differences: DIFFERENCES };

// The socket view shows the same eye with the tear parts and bones round it.
MODELS.socket!.parts = [...MODELS.outside!.parts, ...SOCKET_ONLY];
