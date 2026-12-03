/**
 * A very simple model of focusing, in dioptres (1 ÷ metres). It is not an eye test.
 * The eye lens can add 0 to `reach` of extra bending. `extra` is bending the eye has too much (+) or too little (−).
 * Glasses add their own. What is left over is the focus error: above 0 the image forms in front of the retina,
 * below 0 it would form behind it.
 */
export type Kind = 'normal' | 'nearsight' | 'farsight' | 'older';
export type Glasses = 'none' | 'concave' | 'convex';
export type Distance = 'far' | 'middle' | 'near';
export type Light = 'dim' | 'room' | 'bright';
export interface Setting { kind: Kind; glasses: Glasses; distance: Distance; light: Light }

export const EYES: Record<Kind, { name: string; extra: number; reach: number }> = {
  normal: { name: 'Usual eye', extra: 0, reach: 4 },
  nearsight: { name: 'Near-sight', extra: 2, reach: 4 },
  farsight: { name: 'Far-sight', extra: -2, reach: 4 },
  older: { name: 'Older eye', extra: 0, reach: 2 },
};
export const GLASSES: Record<Glasses, number> = { none: 0, concave: -2, convex: 2 };
/** Distance of the object, as 1 ÷ metres: far away, 50 cm, 25 cm. */
export const DISTANCES: Record<Distance, number> = { far: 0, middle: 2, near: 4 };
/** Width of the pupil in the model, compared with its widest. */
export const PUPIL: Record<Light, number> = { dim: 1, room: 0.7, bright: 0.42 };

export function focus({ kind, glasses, distance, light }: Setting) {
  const eye = EYES[kind];
  const need = DISTANCES[distance] - eye.extra - GLASSES[glasses];
  const lens = Math.min(eye.reach, Math.max(0, need));
  const error = lens - need;
  const where: 'on' | 'front' | 'behind' = Math.abs(error) < 0.25 ? 'on' : error > 0 ? 'front' : 'behind';
  const pupil = PUPIL[light];
  const shape: 'thin' | 'thicker' | 'thick' = lens > 2.5 ? 'thick' : lens > 0.5 ? 'thicker' : 'thin';
  return { lens, error, where, pupil, blur: Math.abs(error) * pupil, shape };
}

export function explain(s: Setting) {
  const f = focus(s);
  const head = f.where === 'on' ? 'Sharp: the image forms on the retina.'
    : f.where === 'front' ? 'Blurred: the image forms in front of the retina.' : 'Blurred: the image would form behind the retina.';
  const lens = f.shape === 'thin' ? 'The ciliary muscles are relaxed and the eye lens is thin.'
    : f.shape === 'thick' ? 'The ciliary muscles squeeze, so the eye lens is thick.' : 'The ciliary muscles squeeze a little, so the eye lens is a bit thicker.';
  return { head, lens };
}

export type Goal = 'near' | 'myopia' | 'hypermetropia' | 'pupil';
export function goals(s: Setting): Goal[] {
  const f = focus(s), out: Goal[] = [];
  if (s.kind === 'normal' && s.glasses === 'none' && s.distance === 'near' && f.where === 'on') out.push('near');
  if (s.kind === 'nearsight' && s.glasses === 'concave' && s.distance === 'far' && f.where === 'on') out.push('myopia');
  if (s.kind === 'farsight' && s.glasses === 'convex' && s.distance === 'near' && f.where === 'on') out.push('hypermetropia');
  if (s.light === 'bright') out.push('pupil');
  return out;
}
