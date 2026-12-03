/**
 * How the joints move. Joint centres and axes (metres, model space) were measured on this model by the
 * skeleton lab. A motion that a kind of joint does not allow leaves every bone where it is.
 * Simplifications are listed in NOTES.md.
 */
import * as THREE from 'three';
import { arm, forearm, shin, SKULL_BONES } from './bones';

export type Motion = 'bend' | 'side' | 'twist';
export type Kind = 'hinge' | 'ball' | 'pivot' | 'fixed';
export type JointId = 'elbow' | 'knee' | 'shoulder' | 'hip' | 'neck' | 'skull';

export const MOTIONS: { id: Motion; name: string }[] = [
  { id: 'bend', name: 'Swing front and back' },
  { id: 'side', name: 'Swing out sideways' },
  { id: 'twist', name: 'Turn round' },
];
export const KINDS: Record<Kind, { name: string; moves: Motion[]; text: string }> = {
  hinge: { name: 'Hinge joint', moves: ['bend'], text: 'Bends and straightens in one direction only, like a door on its hinge.' },
  ball: { name: 'Ball-and-socket joint', moves: ['bend', 'side', 'twist'], text: 'The rounded end of one bone fits into a hollow in another, so it can move in many directions.' },
  pivot: { name: 'Pivot joint', moves: ['twist'], text: 'One bone turns round on another. This lets you turn your head from side to side.' },
  fixed: { name: 'Fixed joint', moves: [], text: 'The bones are joined tightly and do not move. Together they make a strong box round the brain.' },
};

export interface Frame { at: [number, number, number]; wide: number; tall: number; from: [number, number, number] }
export interface Joint { id: JointId; name: string; kind: Kind; where: string; frame: Frame; moving: string[]; try: Record<Motion, string> }

const NO_HINGE = (name: string) => ({
  side: `The ${name} cannot do this. The shapes of the bone ends and strong ligaments stop it.`,
  twist: `The ${name} joint itself cannot turn round.`,
});

export const JOINTS: Joint[] = [
  {
    id: 'elbow', name: 'Elbow', kind: 'hinge', where: 'Upper arm bone with the forearm bones.', moving: forearm('right'),
    frame: { at: [-0.23, 0.24, 0.06], wide: 0.5, tall: 0.74, from: [-1, 0.08, 0.35] },
    try: { bend: 'The forearm swings up and down.', side: NO_HINGE('elbow').side, twist: `${NO_HINGE('elbow').twist} Turning your palm happens between the two forearm bones.` },
  },
  {
    id: 'knee', name: 'Knee', kind: 'hinge', where: 'Thigh bone with the shin bone.', moving: [...shin('right'), 'patella-right'],
    frame: { at: [-0.08, -0.52, -0.12], wide: 0.55, tall: 0.82, from: [-1, 0.05, 0.25] },
    try: { bend: 'The lower leg swings back and comes forward again.', ...NO_HINGE('knee') },
  },
  {
    id: 'shoulder', name: 'Shoulder', kind: 'ball', where: 'Round head of the upper arm bone in a shallow socket on the shoulder blade.', moving: arm('right'),
    frame: { at: [-0.24, 0.34, 0.08], wide: 0.76, tall: 0.84, from: [-0.6, 0.12, 1] },
    try: { bend: 'The whole arm swings forwards.', side: 'The whole arm swings out from the body.', twist: 'The upper arm bone turns in its socket. The elbow is bent so that you can see it.' },
  },
  {
    id: 'hip', name: 'Hip', kind: 'ball', where: 'Round head of the thigh bone in a deep socket of the hip bone.', moving: ['femur-right', 'patella-right', ...shin('right')],
    frame: { at: [-0.14, -0.34, 0.04], wide: 0.82, tall: 1.12, from: [-0.65, 0.1, 1] },
    try: { bend: 'The whole leg swings forwards.', side: 'The whole leg swings out to the side.', twist: 'The thigh bone turns in its socket. The knee is bent so that you can see it.' },
  },
  {
    id: 'neck', name: 'Neck', kind: 'pivot', where: 'The top bone of the backbone turns round the second one, carrying the skull.',
    moving: ['c1', ...SKULL_BONES, 'tooth-*', 'gingiva-*'],
    frame: { at: [0, 0.69, -0.01], wide: 0.3, tall: 0.34, from: [0.25, 0.2, 1] },
    try: { bend: 'This joint does not do that. Nodding uses the other neck joints.', side: 'This joint does not do that. Tilting your head uses the other neck joints.', twist: 'The head turns from side to side, as when you say “no”.' },
  },
  {
    id: 'skull', name: 'Skull', kind: 'fixed', where: 'Joins between the flat bones of the skull. Colours show the separate bones.', moving: [],
    frame: { at: [0, 0.745, -0.015], wide: 0.24, tall: 0.26, from: [0.8, 0.45, 0.7] },
    try: { bend: 'Nothing moves. These bones are fixed together.', side: 'Nothing moves. These bones are fixed together.', twist: 'Nothing moves. These bones are fixed together.' },
  },
];
export const joint = (id: JointId) => JOINTS.find((j) => j.id === id)!;
export const allows = (id: JointId, motion: Motion) => KINDS[joint(id).kind].moves.includes(motion);

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();
const P = {
  elbow: new THREE.Vector3(-0.208944, 0.25805, -0.039508), knee: new THREE.Vector3(-0.074061, -0.40132, -0.032857),
  shoulder: new THREE.Vector3(-0.161803, 0.532337, -0.033147), hip: new THREE.Vector3(-0.087289, 0.028405, -0.030102),
  neck: new THREE.Vector3(-0.001014, 0.663809, -0.03209),
};
const AXIS = {
  elbow: V(0.989256, -0.102237, 0.104501), knee: V(0.999145, -0.000196, -0.041337),
  shoulder: V(-0.169342, -0.985292, -0.02285), hip: V(0.030766, -0.999506, -0.006407),
  x: V(1, 0, 0), y: V(0, 1, 0), z: V(0, 0, 1),
};
/** Furthest angle shown, in degrees: moderate, so that no bone passes through another. */
export const REACH: Record<JointId, Partial<Record<Motion, number>>> = {
  elbow: { bend: 130 }, knee: { bend: 110 }, shoulder: { bend: 90, side: 80, twist: 40 }, hip: { bend: 70, side: 35, twist: 35 }, neck: { twist: 40 }, skull: {},
};

const about = (pivot: THREE.Vector3, axis: THREE.Vector3, deg: number) =>
  new THREE.Matrix4().makeTranslation(pivot.x, pivot.y, pivot.z)
    .multiply(new THREE.Matrix4().makeRotationAxis(axis, THREE.MathUtils.degToRad(deg)))
    .multiply(new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z));

/**
 * Where every moved bone goes, as a matrix from its resting place. `amount` is 0..1 for the swings and
 * -1..1 for turning. Bones not in the result stay still.
 */
export function pose(id: JointId, motion: Motion | null, amount: number): Map<string, THREE.Matrix4> {
  const out = new Map<string, THREE.Matrix4>();
  if (!motion || !allows(id, motion)) return out;
  const deg = (REACH[id][motion] ?? 0) * amount;
  const put = (names: string[], m: THREE.Matrix4) => names.forEach((n) => out.set(n, m));
  const j = joint(id);
  if (id === 'elbow') put(j.moving, about(P.elbow, AXIS.elbow, -deg));
  else if (id === 'knee') {
    put(shin('right'), about(P.knee, AXIS.knee, deg));
    put(['patella-right'], about(P.knee, AXIS.knee, deg * 0.7));
  } else if (id === 'neck') put(j.moving, about(P.neck, AXIS.y, deg));
  else if (id === 'shoulder' || id === 'hip') {
    const m = motion === 'bend' ? about(P[id], AXIS.x, -deg) : motion === 'side' ? about(P[id], AXIS.z, -deg) : about(P[id], AXIS[id], deg);
    put(j.moving, m);
    if (motion === 'twist') {
      // The next joint down is held bent, so that the turning of the long bone can be seen.
      if (id === 'shoulder') put(forearm('right'), m.clone().multiply(about(P.elbow, AXIS.elbow, -90)));
      else {
        put(shin('right'), m.clone().multiply(about(P.knee, AXIS.knee, 90)));
        put(['patella-right'], m.clone().multiply(about(P.knee, AXIS.knee, 63)));
      }
    }
  }
  return out;
}

/** The share of the full movement at a time (seconds). */
export const amountAt = (motion: Motion, t: number) => (motion === 'twist' ? Math.sin((t * Math.PI * 2) / 3.6) : (1 - Math.cos((t * Math.PI * 2) / 3.2)) / 2);

export type Tried = `${JointId}:${Motion}`;
const all = (tried: Tried[], id: JointId) => MOTIONS.every((m) => tried.includes(`${id}:${m.id}`));
export const CHALLENGES: { id: string; text: string; met: (tried: Tried[]) => boolean }[] = [
  { id: 'ball', text: 'Move a ball-and-socket joint all 3 ways', met: (t) => all(t, 'shoulder') || all(t, 'hip') },
  { id: 'hinge', text: 'Test a hinge joint all 3 ways', met: (t) => all(t, 'elbow') || all(t, 'knee') },
  { id: 'no', text: 'Make the skeleton say “no”', met: (t) => t.includes('neck:twist') },
  { id: 'fixed', text: 'Try to move a fixed joint', met: (t) => t.some((x) => x.startsWith('skull:')) },
];
