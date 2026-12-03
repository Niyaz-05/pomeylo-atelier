/** Where the light rays of the focusing model go, on the cut face of the 3D eye. */
import { focus, type Setting } from './seeing';

/* Places in the cut model, in metres: x runs from the front (left) to the back. */
export const RETINA = 0.0099, CORNEA = -0.0126, LENS = -0.0087, NODE = -0.006, AXIS = 0.0003, START = -0.03;

/** Where the rays meet: in front of the retina when the error is above 0, behind it when below. */
export const meet = (error: number) => RETINA - Math.max(-2.5, Math.min(2.5, error)) * 0.0026;

/** The rays from one end of the thing looked at: its image lands at height `image` (the other side of the axis). */
export function rays(s: Setting, image: number): [number, number][][] {
  const f = focus(s), x = meet(f.error), half = 0.0027 * f.pupil;
  const slope = image / (x - NODE); // the ray through the middle goes straight
  const near = { far: 0, middle: -0.034, near: -0.031 }[s.distance];
  return [-1, 0, 1].map((k) => {
    const enter = AXIS + k * half + slope * (CORNEA - NODE);
    // Rays from far away arrive side by side; from a near thing they spread out from one point.
    const source = near ? AXIS + slope * (near - NODE) : 0;
    const startY = near ? source + (enter - source) * ((START - near) / (CORNEA - near)) : enter - slope * (CORNEA - START);
    const atLens = AXIS + k * half * 0.8 + slope * (LENS - NODE);
    const toY = AXIS + image;
    const end = atLens + (toY - atLens) * ((RETINA - LENS) / (x - LENS));
    const path: [number, number][] = [[START, startY], [CORNEA, enter], [LENS, atLens]];
    if (x < RETINA) path.push([x, toY]);
    path.push([RETINA, end]);
    return path;
  });
}
