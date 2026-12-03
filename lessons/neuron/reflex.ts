/**
 * The reflex model: which message arrives where, and in what order, when a finger comes near a flame,
 * with the path whole or blocked in one place. Times are seconds of the slowed-down animation, not real times.
 */
export type Cut = 'none' | 'sensory' | 'up' | 'motor';

export const CUTS: { id: Cut; name: string }[] = [
  { id: 'none', name: 'Nothing' },
  { id: 'sensory', name: 'Nerve from finger' },
  { id: 'motor', name: 'Nerve to muscle' },
  { id: 'up', name: 'Path to brain' },
];

export interface Outcome {
  reachesCord: boolean;
  /** The upper-arm muscle gets the message and the hand pulls away. */
  pulls: boolean;
  /** The message reaches the brain, so the person feels it. */
  feels: boolean;
}

export function outcome(cut: Cut): Outcome {
  const reachesCord = cut !== 'sensory';
  return { reachesCord, pulls: reachesCord && cut !== 'motor', feels: reachesCord && cut !== 'up' };
}

/** When each stretch of the journey starts and ends. */
export const TIMES = { sensory: [0.3, 1.8], motor: [2.2, 3.4], up: [2.2, 4.2], pull: [3.4, 4.0] } as const;
export const END = 5;

const span = (t: number, [a, b]: readonly [number, number]) => Math.min(1, Math.max(0, (t - a) / (b - a)));

export interface Signal {
  /** How far along each stretch the message has got, 0 to 1. A blocked stretch stops half way. */
  sensory: number; motor: number; up: number;
  /** How far the arm has pulled away, 0 to 1. */
  pull: number;
  felt: boolean;
}

export function signal(t: number, cut: Cut): Signal {
  const o = outcome(cut);
  const held = (v: number, blocked: boolean) => (blocked ? Math.min(v, 0.5) : v);
  return {
    sensory: held(span(t, TIMES.sensory), cut === 'sensory'),
    motor: o.reachesCord ? held(span(t, TIMES.motor), cut === 'motor') : 0,
    up: o.reachesCord ? held(span(t, TIMES.up), cut === 'up') : 0,
    pull: o.pulls ? span(t, TIMES.pull) : 0,
    felt: o.feels && t >= TIMES.up[1],
  };
}

/** Said while the message travels. */
export function say(t: number, cut: Cut): string {
  const o = outcome(cut);
  if (t <= 0) return 'Ready. The finger is just above the flame.';
  if (t < TIMES.sensory[1]) return 'The skin senses heat. A message runs up the arm.';
  if (!o.reachesCord) return 'The message is stopped. The arm does not move and nothing is felt.';
  if (t < TIMES.pull[0]) return o.pulls ? 'In the spinal cord the message turns back to the arm, and also goes up.' : 'The message cannot get through to the muscle.';
  if (t < TIMES.up[1]) return o.pulls ? 'The muscle contracts. The hand is moving away.' : 'The arm stays where it is.';
  if (o.pulls && o.feels) return 'The hand pulled away first. Then the brain got the message: “Hot!”';
  if (o.pulls) return 'The hand pulled away, but nothing was felt.';
  return 'The pain is felt, but this reflex cannot move the arm.';
}

export type Goal = 'order' | 'numb' | 'stuck';
export const GOALS: { id: Goal; text: string }[] = [
  { id: 'order', text: 'Guess, then run with nothing blocked.' },
  { id: 'numb', text: 'Make the arm pull away with nothing felt.' },
  { id: 'stuck', text: 'Make it felt, but the arm stays.' },
];
export const PREDICT = {
  question: 'Which happens first?',
  options: ['You feel the pain', 'The arm moves'],
  answer: 1,
};

/** Goals met by a finished run. The first also needs a guess made before it. */
export function reach(done: Goal[], cut: Cut, predicted: number | null): Goal[] {
  const o = outcome(cut);
  const got: Goal | null = cut === 'none' ? (predicted === null ? null : 'order') : o.pulls && !o.feels ? 'numb' : o.feels && !o.pulls ? 'stuck' : null;
  return got && !done.includes(got) ? [...done, got] : done;
}
