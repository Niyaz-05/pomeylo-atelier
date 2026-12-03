/**
 * The breathing model. One number, `level`, says how far the chest has filled: 0 is the fullest breath
 * out, 1 the deepest breath in. It moves the ribs, the diaphragm and the lungs of the 3D chest
 * (metres; x to the body's left, y up, z to the front). It shows which way things move
 * (docs/SYLLABUS.md, section 13, facts 6, 7 and 12). Distances and times are chosen to be easy to see.
 */
export type Pace = 'rest' | 'run';
export type Direction = 'in' | 'out' | 'still';
export type Vec = [number, number, number];

export const PACES: Record<Pace, { name: string; low: number; high: number; period: number }> = {
  rest: { name: 'Resting', low: 0.2, high: 0.55, period: 4.4 },
  run: { name: 'Running', low: 0.1, high: 0.95, period: 2.2 },
};

/** Where an automatic breath is after `t` seconds: first in, then out. */
export function levelAt(pace: Pace, t: number): number {
  const { low, high, period } = PACES[pace];
  return low + ((high - low) * (1 - Math.cos((2 * Math.PI * t) / period))) / 2;
}
export const directionAt = (pace: Pace, t: number): Direction => {
  const u = (((t / PACES[pace].period) % 1) + 1) % 1;
  return u < 0.5 ? 'in' : 'out';
};
export const directionOf = (change: number): Direction => (change > 1e-6 ? 'in' : change < -1e-6 ? 'out' : 'still');

/** How full to draw the "air in the lungs" bar. It never empties: some air always stays. */
export const AIR_LEFT = 0.28;
export const airInLungs = (level: number) => AIR_LEFT + (1 - AIR_LEFT) * level;

export const SAY: Record<Direction, { head: string; ribs: string; diaphragm: string; space: string; air: string }> = {
  in: { head: 'Breathing in', ribs: 'move up and out', diaphragm: 'moves down', space: 'gets bigger', air: 'flows in' },
  out: { head: 'Breathing out', ribs: 'move down and in', diaphragm: 'moves up', space: 'gets smaller', air: 'flows out' },
  still: { head: 'Holding still', ribs: 'not moving', diaphragm: 'not moving', space: 'stays the same', air: 'not flowing' },
};

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (v: number) => { const u = clamp(v); return u * u * (3 - 2 * u); };

/** The joints of the ribs with the backbone lie about here, front to back. */
const BACK = -0.055;
const LIFT = 0.019, FORWARD = 0.014, SIDE = 0.013, DROP = 0.032;

/** Ribs, rib cartilages, breastbone (and the skin over them): up, forward and sideways, still at the backbone. */
export function ribShift(x: number, y: number, z: number, level: number): Vec {
  const front = clamp((z - BACK) / 0.155);
  // Fades out above the first rib and below the rib cage, so the skin does not tear.
  const here = smooth((y - 1.06) / 0.08) * (1 - smooth((y - 1.44) / 0.07));
  const k = level * here;
  return [
    SIDE * k * clamp(x / 0.11, -1, 1) * smooth(front * 2.2),
    LIFT * k * smooth(front * 1.6),
    FORWARD * k * front,
  ];
}

/** The diaphragm: its edge goes with the lower ribs; the top of the dome moves down, so it flattens. */
export function diaphragmShift(x: number, y: number, z: number, level: number): Vec {
  const dome = smooth((y - 1.12) / 0.13);
  const [dx, dy, dz] = ribShift(x, y, z, level);
  const edge = 1 - dome;
  return [dx * edge, dy * edge * 0.4 - DROP * level * dome, dz * edge];
}

/** The lungs follow the chest wall at their sides and the diaphragm at their base; the top barely moves. */
export function lungShift(x: number, y: number, z: number, level: number): Vec {
  const base = 1 - smooth((y - 1.22) / 0.19);
  const [dx, dy, dz] = ribShift(x, y, z, level);
  // The inner faces, next to the heart, hardly move sideways.
  const outer = smooth((Math.abs(x) - 0.012) / 0.06);
  return [dx * 0.85 * outer, dy * 0.45 * (1 - base) - DROP * 0.9 * level * base, dz * 0.8];
}

/** The windpipe stays put; the branches deeper in the lungs go with them. */
export function airwayShift(x: number, y: number, z: number, level: number): Vec {
  const deep = smooth((Math.hypot(x, y - 1.35) - 0.012) / 0.08) * (1 - smooth((y - 1.35) / 0.03));
  const [dx, dy, dz] = lungShift(x, y, z, level);
  return [dx * deep, dy * deep, dz * deep];
}

export type Goal = 'full' | 'empty';
/** The two things to try by hand. Breathing right out counts only after a deep breath in. */
export function reach(done: Goal[], level: number): Goal[] {
  if (level >= 0.97 && !done.includes('full')) return [...done, 'full'];
  if (level <= 0.03 && done.includes('full') && !done.includes('empty')) return [...done, 'empty'];
  return done;
}

export const PREDICT = {
  q: 'The diaphragm moves down and the ribs move up and out. What happens next?',
  options: ['The space gets smaller and air flows out', 'The space gets bigger and air flows in', 'The space stays the same and no air moves'],
  answer: 1,
};

/** How much of each gas, in air breathed in and out (section 13, fact 9). Percent; bar values are mid-points. */
export const GASES = [
  { id: 'oxygen', name: 'Oxygen', in: { text: 'about 21%', value: 21 }, out: { text: 'about 16–17%', value: 16.5 }, full: 25 },
  { id: 'carbon', name: 'Carbon dioxide', in: { text: 'about 0.04%', value: 0.04 }, out: { text: 'about 4–5%', value: 4.5 }, full: 25 },
] as const;

/** Which way each gas goes at an air sac (fact 5). */
export const CROSSING = [
  { id: 'oxygen', q: 'Oxygen passes…', right: 'air → blood', wrong: 'blood → air' },
  { id: 'carbon', q: 'Carbon dioxide passes…', right: 'blood → air', wrong: 'air → blood' },
] as const;
