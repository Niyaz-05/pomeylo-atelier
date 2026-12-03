/**
 * Where everything in the four division models is, at any moment. `t` runs from 0 (first step) to the last
 * step; whole numbers are the steps a student sees. The models are teaching pictures, not measurements:
 * the dividing cells are given only four chromosomes (two long, two short) so that each can be followed.
 */
export type Kind = 'mitosis' | 'meiosis' | 'binary' | 'multiple';
export type V = [number, number, number];

export const STEP_COUNT: Record<Kind, number> = { mitosis: 6, meiosis: 8, binary: 4, multiple: 4 };

/** 0 at `a` or before, 1 at `b` or after, smooth between. */
export const ramp = (t: number, a: number, b: number) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** The value at `t` on a path that has one value at each whole step; steps without a value hold the last one. */
function keyed<T extends number[]>(keys: Record<number, T>, t: number): T {
  const at = Object.keys(keys).map(Number).sort((a, b) => a - b);
  const before = [...at].reverse().find((k) => k <= t) ?? at[0]!;
  const after = at.find((k) => k > t);
  if (after === undefined || t <= before) return keys[before]!;
  // Movement takes the last whole step before the next key.
  const k = ramp(t, after - 1, after);
  return keys[before]!.map((v, i) => mix(v, keys[after]![i]!, k)) as T;
}

export interface Chromatid {
  key: string;
  /** Which chromosome it belongs to; two chromatids with the same one are copies of each other. */
  chromosome: number;
  long: boolean;
  /** 0 and 1: the two chromosomes of a pair; 2: brought in by the other sex cell. */
  colour: 0 | 1 | 2;
  pos: V;
  /** Turn about the line of sight, and about its own upright axis (radians). */
  roll: number;
  yaw: number;
  /** Which of the two joined copies it is, +1 or -1. */
  side: 1 | -1;
  /** 0: joined to its copy in an X shape. 1: on its own, pulled into a V shape. */
  open: number;
  /** 0 to 1: not yet to be seen, or clearly seen. */
  show: number;
}

/** The four chromosomes of the model cells. */
export const CHROMOSOMES = [
  { long: true, colour: 0 }, { long: true, colour: 1 }, { long: false, colour: 0 }, { long: false, colour: 1 },
] as const;
const SIDES = [1, -1] as const;

/* ---------- mitosis ---------- */
const SCATTER: V[] = [[-0.52, 0.34, 0.2], [0.42, 0.45, -0.05], [-0.28, -0.5, 0.05], [0.5, -0.28, 0.25]];
const SCATTER_ROLL = [0.9, 2.2, -0.5, 1.4];
const LINE_X = [-1.17, 0.36, -0.43, 1.14], LINE_Z = [0.22, 0.05, 0.4, 0.2], LINE_YAW = [0.75, -0.65, 0.5, -0.7];

function mitosis(t: number): Chromatid[] {
  return CHROMOSOMES.flatMap((c, i) => SIDES.map((side) => {
    const [x, y, z] = keyed<V>({ 2: SCATTER[i]!, 3: [LINE_X[i]!, 0, LINE_Z[i]!], 4: [LINE_X[i]! * 0.96, side * 1.3, LINE_Z[i]!], 5: [LINE_X[i]! * 0.62, side * 1.38, LINE_Z[i]!] }, t);
    const [roll, yaw] = keyed<[number, number]>({ 2: [SCATTER_ROLL[i]!, 0.3], 3: [0, LINE_YAW[i]!] }, t);
    return { key: `${i}${side}`, chromosome: i, long: c.long, colour: c.colour, side, pos: [x, y, z] as V, roll, yaw, open: ramp(t, 3.05, 3.6), show: ramp(t, 1.25, 2) * (1 - 0.45 * ramp(t, 4.4, 5)) };
  }));
}

/* ---------- meiosis ---------- */
/** Matching chromosomes face each other across the middle; which colour is on top differs from pair to pair. */
const PAIR_X = [-0.7, -0.7, 0.75, 0.75];
const TOP = [1, -1, -1, 1] as const;
const COPY_SCATTER: V[] = [[-0.5, 0.42, 0.2], [0.45, 0.4, -0.05], [-0.38, -0.46, 0.1], [0.5, -0.38, 0.2]];
/** In the second division the two chromosomes of a half lie one above the other, long one nearer the middle. */
const SECOND_Y = [0.66, 0.66, 1.66, 1.66];
/** Chromosomes of the other sex cell in the last step. */
const PARTNER = [{ long: true }, { long: false }];

function meiosis(t: number): Chromatid[] {
  const join = ramp(t, 6.2, 7);
  const own = CHROMOSOMES.flatMap((c, i) => SIDES.map((side) => {
    const half = TOP[i]!, y = half * SECOND_Y[i]!;
    // Turned a quarter, copy +1 lies to the left.
    const quarterX = -side * 1.05, quarterY = half * (c.long ? 0.8 : 1.52);
    let pos = keyed<V>({
      1: COPY_SCATTER[i]!, 2: [PAIR_X[i]!, half * 0.44, 0.2], 3: [PAIR_X[i]!, half * 1.25, 0.2], 4: [PAIR_X[i]! * 0.8, half * 1.18, 0.2],
      5: [0, y, 0.2], 6: [quarterX, quarterY, 0.2],
    }, t);
    let [roll, yaw] = keyed<[number, number]>({ 1: [SCATTER_ROLL[i]!, 0.3], 2: [0, c.long ? 0.45 : -0.4], 4: [0, c.long ? 0.45 : -0.4], 5: [Math.PI / 2, 0.15] }, t);
    // Only the top left cell goes on to the last step.
    const stays = half === 1 && side === 1;
    if (stays && t > 6) {
      pos = [mix(pos[0], -0.55, join), mix(pos[1], c.long ? 0.42 : -0.5, join), 0.25];
      roll = mix(roll, c.long ? 1.2 : 2.0, join); yaw = mix(yaw, 0.2, join);
    }
    return {
      key: `${i}${side}`, chromosome: i, long: c.long, colour: c.colour as Chromatid['colour'], side, pos, roll, yaw,
      open: ramp(t, 5.05, 5.6), show: ramp(t, 1.15, 2) * (stays ? 1 : 1 - ramp(t, 6.1, 6.55)),
    };
  }));
  const partner = PARTNER.map((c, j): Chromatid => ({
    key: `p${j}`, chromosome: 4 + j, long: c.long, colour: 2, side: 1, open: 1, yaw: -0.2,
    pos: [mix(2.9, 0.58, join), c.long ? 0.2 : -0.62, 0.25], roll: c.long ? -1.25 : -2.1, show: ramp(t, 6.3, 6.8),
  }));
  return [...own, ...partner];
}

export const chromatids = (kind: 'mitosis' | 'meiosis', t: number) => (kind === 'mitosis' ? mitosis(t) : meiosis(t));
/** The chromatids that can be seen. */
export const seen = (kind: 'mitosis' | 'meiosis', t: number) => chromatids(kind, t).filter((c) => c.show > 0.5);

/** How many cells there are and how many chromosomes each has, at a whole step. */
export function counts(kind: 'mitosis' | 'meiosis', step: number): { cells: number; each: number } {
  if (kind === 'mitosis') return { cells: step >= 5 ? 2 : 1, each: 4 };
  if (step >= 7) return { cells: 1, each: 4 };
  return { cells: step >= 6 ? 4 : step >= 4 ? 2 : 1, each: step >= 4 ? 2 : 4 };
}

/* ---------- binary fission (Amoeba) ---------- */
export function amoeba(t: number) {
  const pinch = ramp(t, 1.1, 2), apart = ramp(t, 2.35, 3);
  return {
    /** Two separate bodies, or still one. */
    two: t > 2.35,
    /** Half the length of the single body, and how deep its waist is (0 to 1). */
    half: mix(1.7, 2.3, ramp(t, 0.2, 2)),
    waist: pinch * 0.8,
    /** Distance of each new body from the middle. */
    gap: mix(1.18, 1.42, apart),
    /** Distance of each nucleus from the middle: one nucleus while it is 0. */
    nuclei: t > 2.35 ? mix(1.18, 1.42, apart) : mix(0, 1.08, ramp(t, 0.15, 1.6)),
  };
}

/* ---------- multiple fission (Plasmodium) ---------- */
/** Eight places for the eight new cells of the model. */
export const PLACES: [number, number][] = [[0, 0.04], ...Array.from({ length: 7 }, (_, i): [number, number] => { const a = (i / 7) * Math.PI * 2 + 0.3; return [Math.cos(a), Math.sin(a)]; })];
export function plasmodium(t: number) {
  const many = ramp(t, 0.15, 1), cut = ramp(t, 1.2, 2), free = ramp(t, 2.15, 3);
  return {
    nuclei: t < 0.5 ? 1 : 8,
    /** Size of the single parent cell, and how much of it is left. */
    body: mix(0.82, 1.5, many), parent: 1 - cut,
    /** How clearly the new small cells stand out. */
    cut,
    /** Places of the nuclei (and later of the new cells round them). */
    at: PLACES.map(([x, y], i): V => {
      const out = i === 0 ? 0 : mix(0.95, 2.18, free) * (t < 0.5 ? 0 : many);
      return [x * out + (i === 0 ? mix(0, -0.35, free) : 0), y * out + (i === 0 ? mix(0, 0.5, free) : 0), mix(0.18, 0.35, free)];
    }),
    /** How much of the red blood cell is left to see. */
    host: 1 - 0.85 * free,
  };
}
