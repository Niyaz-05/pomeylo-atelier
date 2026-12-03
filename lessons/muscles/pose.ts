/**
 * How the left arm model bends. Points are in the anatomy data's metres (y up, the person faces +z).
 * The forearm turns about the elbow. The biceps keeps the length of its lower tendon while its belly gets
 * shorter and thicker; the triceps tendon wraps round the elbow, so that muscle is stretched.
 */
export type V = [number, number, number];

export const ELBOW: V = [0.215, 0.262, -0.032];

const smooth = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** A point turned forwards about the elbow. */
export function turn([x, y, z]: V, deg: number): V {
  const r = (deg * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r), dy = y - ELBOW[1], dz = z - ELBOW[2];
  return [x, ELBOW[1] + dy * c + dz * s, ELBOW[2] - dy * s + dz * c];
}

export type Muscle = 'biceps' | 'brachialis' | 'triceps';
const BINS = 40;

export interface Shape { top: number; bottom: number; line: V[] }
/** The middle line of a muscle, from its top end to its bottom end. */
export function measure(pos: ArrayLike<number>): Shape {
  let top = -Infinity, bottom = Infinity;
  for (let i = 1; i < pos.length; i += 3) { top = Math.max(top, pos[i]!); bottom = Math.min(bottom, pos[i]!); }
  const sum = Array.from({ length: BINS + 1 }, () => [0, 0, 0, 0] as [number, number, number, number]);
  for (let i = 0; i < pos.length; i += 3) {
    const b = sum[Math.round(((top - pos[i + 1]!) / (top - bottom)) * BINS)]!;
    b[0] += pos[i]!; b[1] += pos[i + 1]!; b[2] += pos[i + 2]!; b[3]++;
  }
  const line: V[] = [];
  sum.forEach(([x, y, z, n], i) => {
    if (n) line.push([x / n, y / n, z / n]);
    else line.push([line[i - 1]![0], top - ((top - bottom) * i) / BINS, line[i - 1]![2]]);
  });
  return { top, bottom, line };
}

/** Where a point of a muscle goes, before any thickening. */
function carry(muscle: Muscle, shape: Shape, p: V, deg: number): V {
  if (muscle === 'triceps') return turn(p, deg * (1 - smooth(p[1], 0.262, 0.335)));
  const s = (shape.top - p[1]) / (shape.top - shape.bottom);
  // The belly takes up the shortening; the lower end moves with the forearm without changing length.
  const g = smooth(s, 0.25, muscle === 'biceps' ? 0.84 : 0.97);
  const from = shape.line[shape.line.length - 1]!, to = turn(from, deg);
  return [p[0], p[1] + (to[1] - from[1]) * g, p[2] + (to[2] - from[2]) * g];
}

export const lineAt = (muscle: Muscle, shape: Shape, deg: number) => shape.line.map((p) => carry(muscle, shape, p, deg));
export const lengthOf = (line: V[]) => line.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - line[i]![0], p[1] - line[i]![1], p[2] - line[i]![2]), 0);

/** How much fatter (or thinner) the muscle is drawn: it keeps its volume as it changes length. */
export const girth = (muscle: Muscle, shape: Shape, deg: number) => Math.sqrt(lengthOf(shape.line) / lengthOf(lineAt(muscle, shape, deg)));

/** Writes the bent shape of a muscle into `out`. */
export function bendMuscle(muscle: Muscle, shape: Shape, pos: ArrayLike<number>, deg: number, out: Float32Array) {
  // The belly takes all the change of length, so it swells more than the whole muscle's average.
  const k = girth(muscle, shape, deg), swell = (k - 1) * (muscle === 'triceps' ? 0.8 : 1.5);
  for (let i = 0; i < pos.length; i += 3) {
    const p: V = [pos[i]!, pos[i + 1]!, pos[i + 2]!];
    const s = (shape.top - p[1]) / (shape.top - shape.bottom);
    const j = Math.min(BINS - 1, Math.max(0, Math.floor(s * BINS))), u = s * BINS - j;
    const a = shape.line[j]!, b = shape.line[j + 1]!;
    const cx = a[0] + (b[0] - a[0]) * u, cz = a[2] + (b[2] - a[2]) * u;
    const f = 1 + swell * Math.sin(Math.PI * Math.min(1, Math.max(0, (s - 0.1) / 0.72))) ** 2;
    const q = carry(muscle, shape, [cx + (p[0] - cx) * f, p[1], cz + (p[2] - cz) * f], deg);
    out[i] = q[0]; out[i + 1] = q[1]; out[i + 2] = q[2];
  }
}
