/** The four plant hormones of the lesson and what the model shows for each. */
export type Hormone = 'auxin' | 'gibberellin' | 'cytokinin' | 'abscisic';

export interface Shape {
  /** Stem length, 1 at the start. */
  tall: number;
  /** Bend of the shoot towards the lamp, radians. */
  bend: number;
  /** Cells in the close-up. */
  cells: number;
  /** How far the leaves hang, 0 to 1. */
  wilt: number;
}

/** The model plant after `time` (0 to 100) with one hormone at work. */
export function grow(hormone: Hormone | null, time: number): Shape {
  const t = Math.min(100, Math.max(0, time)) / 100;
  const s: Shape = { tall: 1, bend: 0, cells: 4, wilt: 0 };
  if (hormone === 'auxin') { s.tall += 0.25 * t; s.bend = 0.65 * t; }
  if (hormone === 'gibberellin') s.tall += 0.5 * t;
  if (hormone === 'cytokinin') { s.cells = 4 + Math.round(12 * t); s.tall += 0.08 * t; }
  if (hormone === 'abscisic') s.wilt = t;
  return s;
}

export const HORMONES: { id: Hormone; name: string; does: string }[] = [
  { id: 'auxin', name: 'Auxin', does: 'Helps growth. It makes the shaded side of a shoot grow longer, so the shoot bends to the light.' },
  { id: 'gibberellin', name: 'Gibberellin', does: 'Helps growth. Here the stem grows longer.' },
  { id: 'cytokinin', name: 'Cytokinin', does: 'Promotes cell division. Watch the cells in the round close-up.' },
  { id: 'abscisic', name: 'Abscisic acid', does: 'Slows growth and causes wilting: the leaves droop.' },
];

export const CASES: { text: string; answer: Hormone }[] = [
  { text: 'The leaves of a plant droop and its growth slows.', answer: 'abscisic' },
  { text: 'Cells in a growing part divide again and again.', answer: 'cytokinin' },
  { text: 'A shoot on a window sill bends towards the glass.', answer: 'auxin' },
  { text: 'Which other hormone, besides auxin, aids growth?', answer: 'gibberellin' },
];
