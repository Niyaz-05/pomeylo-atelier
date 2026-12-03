/**
 * The arm model's rules (tested). Each muscle is either getting a nerve signal (it contracts and pulls) or not.
 * Gravity, loads and real speeds are not modelled: the arm moves only when one muscle pulls and the other does not.
 */
export interface Signals { biceps: boolean; triceps: boolean }
export const OFF: Signals = { biceps: false, triceps: false };

/** Elbow bend in degrees: 0 is straight. */
export const STRAIGHT = 0, BENT = 135;
const SPEED = 60;

export function step(angle: number, s: Signals, seconds: number): number {
  const way = Number(s.biceps) - Number(s.triceps);
  return Math.min(BENT, Math.max(STRAIGHT, angle + way * SPEED * seconds));
}

export function say(angle: number, s: Signals): string {
  if (s.biceps && s.triceps) return 'Both pull against each other. The elbow is held still and stiff.';
  if (s.biceps) return angle >= BENT ? 'Fully bent. The biceps is short and thick.' : 'Biceps contracts and pulls the forearm up. Triceps relaxes and is stretched.';
  if (s.triceps) return angle <= STRAIGHT ? 'Straight. The biceps is long again.' : 'Triceps contracts and pulls the arm straight. Biceps relaxes and is stretched.';
  return 'No signal: neither muscle pulls. In this model the arm stays put.';
}

export type Goal = 'bend' | 'straight' | 'hold';
export const GOALS: { id: Goal; text: string }[] = [
  { id: 'bend', text: 'Bend the arm right up.' },
  { id: 'straight', text: 'Then make it straight again.' },
  { id: 'hold', text: 'Hold it half bent and stiff.' },
];

export function reach(done: Goal[], angle: number, s: Signals): Goal[] {
  const add: Goal[] = [];
  if (angle >= BENT - 2) add.push('bend');
  if (angle <= STRAIGHT + 2 && done.includes('bend')) add.push('straight');
  if (s.biceps && s.triceps && angle >= 40 && angle <= 110) add.push('hold');
  const fresh = add.filter((g) => !done.includes(g));
  return fresh.length ? [...done, ...fresh] : done;
}

export const QUESTION = {
  question: 'Can the biceps push the arm straight?',
  options: ['Yes, it relaxes and pushes', 'No, a muscle can only pull'],
  answer: 1,
  why: 'A muscle can only pull. The triceps pulls the arm straight.',
};
