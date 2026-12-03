/**
 * The shape of the young root in the model and where each tissue lies in it. Pure geometry, used both to
 * paint the cut faces and to place the hairs, soil and moving water. General root anatomy of a young
 * dicot root with four xylem arms (like the buttercup slides), not measurements.
 */
import { dice } from '../../src/engine/three/organic';

export type RootId = 'hair' | 'epidermis' | 'cortex' | 'xylem' | 'phloem' | 'meristem' | 'cap' | 'water';
export type V = [number, number, number];

/** The cut top of the model and the very end of the root. */
export const TOP = 2.85, TIP = -3;
export const WIDTH = 1.08;
/** Heights along the root: the cap, the dividing region, and where root hairs grow. */
export const ZONE = { capEnd: TIP + 0.4, capTop: TIP + 1.12, meristemTop: TIP + 1.45, matureLow: TIP + 1.95, hairLow: -0.95, hairHigh: 2.05, soilTop: 2.3 };
/** The wedge cut out of the front: its two faces, in degrees from the direction facing the viewer. */
export const GAP: [number, number] = [-62, 62];
/** The four xylem arms. One lies exactly on the left face; the right face passes through phloem. */
export const ARMS = [-62, 28, 118, 208];
/** Outer edge of each layer, as a share of the radius. */
export const LAYER = { epidermis: 1, cortex: 0.9, endodermis: 0.43, stele: 0.37, xylem: 0.31, core: 0.115, phloemIn: 0.18, phloemOut: 0.31 };

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const dome = (d: number, power: number) => (d <= 0 ? 0 : d >= 1 ? 1 : (1 - (1 - d) ** 2) ** power);

export const radius = (y: number) => WIDTH * dome((y - TIP) / 1.5, 0.6) * (0.9 + 0.1 * clamp((y - TIP) / 5));
/** The radius of the root inside its cap. */
export const inner = (y: number) => radius(y) * dome((y - ZONE.capEnd) / (ZONE.capTop - ZONE.capEnd), 0.55);
/** The root bends a little. */
export const sway = (y: number) => Math.sin((y + 0.4) * 0.85) * 0.11;
/** A point `r` from the root's middle line, at `deg` round it and height `y`. */
export const place = (r: number, deg: number, y: number): V => [sway(y) + Math.sin((deg * Math.PI) / 180) * r, y, Math.cos((deg * Math.PI) / 180) * r];
/** The direction out of a cut face, into the missing wedge. */
export const faceNormal = (deg: number): V => {
  const a = (deg * Math.PI) / 180, s = deg < 0 ? 1 : -1;
  return [Math.cos(a) * s, 0, -Math.sin(a) * s];
};
export const cutAway = (deg: number) => { const a = ((((deg + 180) % 360) + 360) % 360) - 180; return a > GAP[0] && a < GAP[1]; };

/** What lies on a cut face, `u` of the way from the middle to the surface, at height `y`. */
export type Tissue = 'cap' | 'meristem' | 'epidermis' | 'cortex' | 'endodermis' | 'stele' | 'xylem' | 'phloem';
export function faceTissue(u: number, y: number, side: 'left' | 'right'): Tissue {
  const r = u * radius(y), body = inner(y);
  if (y < ZONE.capTop && r >= body - 1e-6) return 'cap';
  if (y < ZONE.meristemTop) return 'meristem';
  return layerAt(r / body, side === 'left' ? GAP[0] : GAP[1]);
}
/** The tissue at share `q` of the radius and angle `deg` in a slice through the grown part of the root. */
export function layerAt(q: number, deg: number): Tissue {
  if (q > LAYER.cortex) return 'epidermis';
  if (q > LAYER.endodermis) return 'cortex';
  if (q > LAYER.stele) return 'endodermis';
  if (q < LAYER.core) return 'xylem';
  const off = Math.min(...ARMS.map((a) => Math.abs(((((deg - a + 180) % 360) + 360) % 360) - 180)));
  if (q < LAYER.xylem && off < 70 && q * Math.sin((off * Math.PI) / 180) < 0.075 * (1.25 - q / LAYER.xylem)) return 'xylem';
  if (q > LAYER.phloemIn && q < LAYER.phloemOut && off > 24) return 'phloem';
  return 'stele';
}
/** The part of the lesson a tissue belongs to (null: not one of the named parts). */
export const PART_OF: Record<Tissue, RootId | null> = { cap: 'cap', meristem: 'meristem', epidermis: 'epidermis', cortex: 'cortex', endodermis: 'cortex', stele: null, xylem: 'xylem', phloem: 'phloem' };

export interface Hair { deg: number; y: number; length: number; points: V[] }
/** Root hairs: shortest where they are youngest, near the tip; none on the cut-away wedge. */
export function makeHairs(count = 720, seed = 17): Hair[] {
  const d = dice(seed), out: Hair[] = [];
  while (out.length < count) {
    const side = d() < 0.5 ? -1 : 1;
    // Most are placed at the two sides, where they are seen against the soil.
    const deg = side * (d() < 0.6 ? GAP[1] + 1 + d() * 55 : GAP[1] + d() * (180 - GAP[1]));
    const y = ZONE.hairLow + d() * (ZONE.hairHigh - ZONE.hairLow);
    const age = (y - ZONE.hairLow) / (ZONE.hairHigh - ZONE.hairLow);
    const length = (0.1 + 0.85 * Math.min(1, age * 2.4) - 0.3 * Math.max(0, age - 0.72) / 0.28) * (0.55 + d() * 0.55);
    const droop = (d() - 0.55) * 0.5, wide = d() - 0.5;
    const points: V[] = [0, 0.34, 0.68, 1].map((k) => {
      const jig = k * length * 0.32;
      const p = place(radius(y) * 0.985 + length * k, deg + wide * k * 14 * length, y + droop * length * k * k);
      return [p[0] + (d() - 0.5) * jig * 0.5, p[1] + (d() - 0.5) * jig, p[2] + (d() - 0.5) * jig * 0.5];
    });
    out.push({ deg, y, length, points });
  }
  return out;
}

/**
 * The way water goes, from the soil into a root hair, across the root to the xylem and up. One path on
 * each side for each height; the part inside the root is drawn just in front of the cut face.
 */
export function waterPaths(heights: number[] = [-0.55, -0.1, 0.35, 0.8, 1.25]): V[][] {
  const out: V[][] = [];
  GAP.forEach((face, side) => heights.forEach((h, i) => {
    const y = h + side * 0.22, n = faceNormal(face);
    const on = (u: number, at: number): V => { const p = place(radius(at) * u, face, at); return [p[0] + n[0] * 0.07, at, p[2] + n[2] * 0.07]; };
    const sign = face < 0 ? -1 : 1, deg = face + sign * 5, length = 0.55 + (i % 3) * 0.12;
    const pipe = side === 0 ? 0.2 : 0.05;
    out.push([
      place(radius(y) + length + 0.55, deg + sign * 8, y - 0.2),
      place(radius(y) + length, deg + sign * 3, y - 0.07),
      place(radius(y) * 1.02, deg, y),
      on(0.94, y), on(0.65, y + 0.04), on(0.42, y + 0.09), on(pipe, y + 0.22),
      on(pipe, (y + 0.22 + TOP) / 2), on(pipe, TOP),
      [on(pipe, TOP)[0], TOP + 0.55, on(pipe, TOP)[2]],
    ]);
  }));
  return out;
}
