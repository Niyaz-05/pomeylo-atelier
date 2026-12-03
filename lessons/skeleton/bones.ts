/** Node names of public/models/skeleton.glb, grouped. "right" is the skeleton's own right. */
export type SideName = 'left' | 'right';
export const both = (...names: string[]) => names.flatMap((n) => [`${n}-left`, `${n}-right`]);
const on = (side: SideName, names: string[]) => names.map((n) => `${n}-${side}`);

export const SKULL_BONES = ['frontal', 'occipital', 'sphenoid', 'ethmoid', 'vomer', 'mandible', ...both('parietal', 'temporal', 'zygomatic', 'maxilla', 'nasal', 'palatine', 'lacrimal')];
const FINGERS = ['index', 'middle', 'ring', 'little'];
const HAND = [
  'scaphoid', 'lunate', 'triquetral', 'pisiform', 'trapezium', 'trapezoid', 'capitate', 'hamate',
  ...[1, 2, 3, 4, 5].map((n) => `metacarpal-${n}`),
  'proximal-phalanx-thumb', 'distal-phalanx-thumb',
  ...FINGERS.flatMap((f) => [`proximal-phalanx-${f}`, `middle-phalanx-${f}`, `distal-phalanx-${f}`]),
];
const FOOT = [
  'calcaneus', 'talus', 'navicular', 'cuboid', 'medial-cuneiform', 'intermediate-cuneiform', 'lateral-cuneiform', 'sesamoids-foot',
  ...[1, 2, 3, 4, 5].flatMap((n) => [`metatarsal-${n}`, `proximal-phalanx-toe-${n}`, `distal-phalanx-toe-${n}`]),
  ...[2, 3, 4, 5].map((n) => `middle-phalanx-toe-${n}`),
];
export const forearm = (side: SideName) => on(side, ['radius', 'ulna', ...HAND]);
export const arm = (side: SideName) => [`humerus-${side}`, ...forearm(side)];
export const shin = (side: SideName) => on(side, ['tibia', 'fibula', ...FOOT]);

export const VERTEBRAE = [
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => `c${n}`), ...Array.from({ length: 12 }, (_, i) => `t${i + 1}`), ...[1, 2, 3, 4, 5].map((n) => `l${n}`), 'sacrum', 'coccyx',
];
