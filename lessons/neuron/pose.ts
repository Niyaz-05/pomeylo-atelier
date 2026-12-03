/** The bend of the left elbow, in the anatomy data's own metres (y up, the person faces +z, their left is +x). */
export type V = [number, number, number];

export const ELBOW: V = [0.2, 1.115, -0.03];
export const TIP: V = [0.279, 0.726, 0.102];
/** Elbow bend when reaching, and after pulling away (radians). */
export const REACH = 0.55, PULLED = 1.35;

const smooth = (v: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

/** How much of the bend a point takes: all of it below the elbow, none above it or on the trunk. */
export const share = (x: number, y: number) => smooth(x, 0.155, 0.175) * (1 - smooth(y, 1.075, 1.165));

/** Where a point goes when the elbow is bent forward by `angle`. */
export function bend([x, y, z]: V, angle: number): V {
  const a = angle * share(x, y);
  const dy = y - ELBOW[1], dz = z - ELBOW[2], c = Math.cos(a), s = Math.sin(a);
  return [x, ELBOW[1] + dy * c + dz * s, ELBOW[2] - dy * s + dz * c];
}

export const angleAt = (pull: number) => REACH + (PULLED - REACH) * pull * pull * (3 - 2 * pull);
