/**
 * Where each tissue lies in a slice across a young dicot stem (sunflower type). `r` is the distance from the
 * middle (1 = outer surface) and `angle` is in degrees. Used to draw the cut faces of the 3D stem.
 */
import type { StemId } from './content';

/** The wedge cut out of the front of the stem, in degrees from the direction facing the viewer. */
export const GAP: [number, number] = [-35, 55];
export const STEP = 30;
/** Twelve bundles in a ring; one lies exactly on each cut face, so that it shows lengthwise. */
export const BUNDLES = Array.from({ length: 360 / STEP }, (_, i) => GAP[0] + i * STEP);
/** True for an angle inside the part that was cut away. */
export const cutAway = (angle: number) => { const a = ((((angle - GAP[0]) % 360) + 360) % 360); return a > 0 && a < GAP[1] - GAP[0]; };

export const LAYER = {
  epidermis: 0.953, collenchyma: 0.87,
  /** Radii of the layers inside one bundle, from the outside in. */
  cap: 0.82, phloem: 0.725, cambium: 0.62, xylem: 0.585, inner: 0.37,
  /** The half-width of a bundle at its widest. */
  wide: 0.15,
};

/** Half the width of a bundle at radius `r`. */
export function bundleWidth(r: number) {
  if (r > LAYER.cap || r < LAYER.inner) return 0;
  const middle = (LAYER.cap + LAYER.inner) / 2, half = (LAYER.cap - LAYER.inner) / 2;
  return LAYER.wide * Math.sqrt(Math.max(0, 1 - ((r - middle - 0.03) / (half + 0.035)) ** 2));
}

/** The tissue at a place `r` from the middle and `side` away from the middle line of a bundle. */
export function inBundle(r: number, side: number): StemId | null {
  const width = bundleWidth(r);
  if (!width || Math.abs(side) > width) return null;
  return r > LAYER.phloem ? 'sclerenchyma' : r > LAYER.cambium ? 'phloem' : r > LAYER.xylem ? 'cambium' : 'xylem';
}

export function tissueAt(r: number, angle: number): StemId {
  if (r > LAYER.epidermis) return 'epidermis';
  if (r > LAYER.collenchyma) return 'collenchyma';
  const nearest = ((((angle - GAP[0] + STEP / 2) % STEP) + STEP) % STEP) - STEP / 2;
  return inBundle(r, r * Math.sin((nearest * Math.PI) / 180)) ?? 'parenchyma';
}
