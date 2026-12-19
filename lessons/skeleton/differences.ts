/** "Differentiate between" questions. Points and key words follow the NCERT book (Class 9 Tissues in Action); see docs/pyq/skeleton.md. */
import type { Difference, Side } from '../../src/engine/types';

/** Our own exam-style drawings (tools/diagrams/skeleton.mjs), made after the NCERT figures. */
const draw = (name: string, file: string): Side => ({ name, image: `/img/diff/${file}.svg`, size: [400, 300] });
const BOOK = 'NCERT Class 9 Science (Exploration), ch 3 Tissues in Action (connective tissue, joints, skeletal system)';

export const DIFFERENCES: Difference[] = [
  {
    id: 'bone-cartilage',
    ask: 'Differentiate between bone and cartilage.',
    heads: ['Bone', 'Cartilage'],
    idea: ['Hard and rigid: strength and support', 'Soft and flexible: bends and cushions'],
    sides: [draw('Backbone: the vertebrae are bone', 'bone'), draw('Backbone: the discs are cartilage', 'cartilage')],
    points: [
      { what: 'Matrix', a: 'Hard and rigid', b: 'Soft and jelly-like' },
      { what: 'Made hard by', a: 'Calcium and phosphorus compounds', b: 'Not hardened; bends and springs back' },
      { what: 'Job', a: 'Strength, support and protection', b: 'Flexibility; cushions ends of bones' },
      { what: 'Examples', a: 'Skull, ribs, vertebrae, elbow', b: 'Ear, tip of nose, discs in backbone' },
    ],
    remember: 'Touch your elbow (bone: hard), then fold your ear (cartilage: bends and springs back).',
    source: BOOK,
  },
  {
    id: 'tendon-ligament',
    ask: 'Differentiate between tendons and ligaments.',
    heads: ['Tendon', 'Ligament'],
    idea: ['Joins a muscle to a bone', 'Joins a bone to another bone'],
    sides: [draw('Knee: a tendon', 'tendon'), draw('Knee: ligaments', 'ligament')],
    points: [
      { what: 'Joins', a: 'Muscle to bone', b: 'Bone to bone' },
      { what: 'Job', a: 'Passes the muscle’s pull to the bone', b: 'Holds the joint steady' },
      { what: 'Result', a: 'Brings about movement', b: 'Limits movement; helps prevent dislocation' },
      { what: 'Feel it', a: 'Wiggle fingers: forearm moves', b: 'Knee will not bend beyond a limit' },
    ],
    remember: 'Tendon: Tied to muscle. Ligament: Links bone to bone.',
    source: BOOK,
  },
  {
    id: 'ball-hinge',
    ask: 'Differentiate between a ball and socket joint and a hinge joint.',
    heads: ['Ball and socket', 'Hinge joint'],
    idea: ['Moves freely in many directions', 'Bends in one direction only'],
    sides: [draw('Ball and socket joint (shoulder)', 'ball-socket'), draw('Hinge joint (elbow)', 'hinge')],
    points: [
      { what: 'How the bones fit', a: 'Rounded end in a shallow hollow', b: 'Bones fit like a door hinge' },
      { what: 'Movement', a: 'Forward, back, sideways and circular', b: 'Bends and straightens one way only' },
      { what: 'Examples', a: 'Shoulder, hip', b: 'Elbow, knee' },
    ],
    remember: 'Swing your arm in a full circle (ball and socket); your knee only folds like a door (hinge).',
    source: BOOK,
  },
];
